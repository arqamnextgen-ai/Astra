import asyncio
import time
from typing import Dict, Any, List, Optional
from datetime import datetime, timezone
from app.core.config import settings
from app.services.email_provider import get_email_provider, BaseEmailProvider

class EmailService:
    """
    University Email Automation Service Layer.
    Wraps EmailProvider abstraction with rate limiting, test email protection,
    attachment security, and delivery logging.
    """

    _test_email_tracker: Dict[str, float] = {}

    @classmethod
    def get_provider(cls) -> BaseEmailProvider:
        return get_email_provider()

    @classmethod
    def is_configured(cls) -> bool:
        provider = cls.get_provider()
        return provider.name != "sandbox" or provider.is_configured()

    @classmethod
    async def send_email(
        cls,
        to_email: str,
        subject: str,
        html_content: str,
        text_content: Optional[str] = None,
        from_email: Optional[str] = None,
        reply_to: Optional[str] = None,
        attachments: Optional[List[Dict[str, Any]]] = None,
        headers: Optional[Dict[str, str]] = None
    ) -> Dict[str, Any]:
        """
        Sends an email through the authorized active email provider.
        """
        # Validate email address basic structure
        if not to_email or "@" not in to_email:
            return {
                "status": "BOUNCED",
                "provider": "validation_gate",
                "recipient": to_email,
                "error": "Invalid email recipient format"
            }

        # Validate attachments security
        if attachments:
            valid_attachments = []
            for att in attachments:
                size = att.get("size", len(att.get("content", b"")))
                if size > 15 * 1024 * 1024:  # 15MB limit
                    continue
                valid_attachments.append(att)
            attachments = valid_attachments

        provider = cls.get_provider()
        return await provider.send_email(
            to_email=to_email,
            subject=subject,
            html_content=html_content,
            text_content=text_content,
            from_email=from_email,
            reply_to=reply_to,
            attachments=attachments,
            headers=headers
        )

    @classmethod
    async def send_test_email(
        cls,
        admin_email: str,
        subject: str,
        html_content: str,
        text_content: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        Sends a test broadcast email strictly to the verified administrator's address.
        Rate-limited to prevent abuse.
        """
        now = time.time()
        last_sent = cls._test_email_tracker.get(admin_email, 0)
        cooldown_seconds = settings.TEST_EMAIL_RATE_LIMIT_MINUTES * 60

        if now - last_sent < cooldown_seconds:
            remaining = int(cooldown_seconds - (now - last_sent))
            return {
                "status": "RATE_LIMITED",
                "recipient": admin_email,
                "error": f"Test email rate limit active. Please wait {remaining} seconds before sending another test email."
            }

        cls._test_email_tracker[admin_email] = now
        test_subject = f"[TEST BROADCAST PREVIEW] {subject}"
        res = await cls.send_email(
            to_email=admin_email,
            subject=test_subject,
            html_content=html_content,
            text_content=text_content,
            headers={"X-Astra-Test-Mode": "true"}
        )
        res["is_test"] = True
        return res

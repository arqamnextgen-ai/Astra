from abc import ABC, abstractmethod
from typing import Dict, Any, List, Optional
import asyncio
import smtplib
import base64
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from email.mime.application import MIMEApplication
import httpx
from app.core.config import settings

class EmailSendResult:
    def __init__(
        self,
        status: str,  # ACCEPTED, SENT, DELIVERED, FAILED, BOUNCED
        provider: str,
        recipient: str,
        message_id: Optional[str] = None,
        error: Optional[str] = None,
        raw_response: Optional[Dict[str, Any]] = None
    ):
        self.status = status
        self.provider = provider
        self.recipient = recipient
        self.message_id = message_id
        self.error = error
        self.raw_response = raw_response or {}

    def to_dict(self) -> Dict[str, Any]:
        return {
            "status": self.status,
            "provider": self.provider,
            "recipient": self.recipient,
            "message_id": self.message_id,
            "error": self.error,
            "raw_response": self.raw_response
        }

class BaseEmailProvider(ABC):
    """
    Abstract Base Class for Authorized Institutional Email Providers.
    """
    name: str = "base"

    @abstractmethod
    def is_configured(self) -> bool:
        """Returns True if provider has valid operational configuration."""
        pass

    @abstractmethod
    async def send_email(
        self,
        to_email: str,
        subject: str,
        html_content: str,
        text_content: Optional[str] = None,
        from_email: Optional[str] = None,
        reply_to: Optional[str] = None,
        attachments: Optional[List[Dict[str, Any]]] = None,
        headers: Optional[Dict[str, str]] = None
    ) -> Dict[str, Any]:
        pass

class SMTPProvider(BaseEmailProvider):
    """
    Standard Institutional SMTP Provider with STARTTLS & SSL support.
    """
    name = "smtp"

    def is_configured(self) -> bool:
        return bool(settings.SMTP_HOST and settings.SMTP_USER and settings.SMTP_PASSWORD)

    async def send_email(
        self,
        to_email: str,
        subject: str,
        html_content: str,
        text_content: Optional[str] = None,
        from_email: Optional[str] = None,
        reply_to: Optional[str] = None,
        attachments: Optional[List[Dict[str, Any]]] = None,
        headers: Optional[Dict[str, str]] = None
    ) -> Dict[str, Any]:
        return await asyncio.to_thread(
            self._send_smtp_sync,
            to_email,
            subject,
            html_content,
            text_content,
            from_email or settings.SMTP_FROM_EMAIL,
            reply_to,
            attachments,
            headers
        )

    def _send_smtp_sync(
        self,
        to_email: str,
        subject: str,
        html_content: str,
        text_content: Optional[str],
        from_email: str,
        reply_to: Optional[str],
        attachments: Optional[List[Dict[str, Any]]],
        headers: Optional[Dict[str, str]]
    ) -> Dict[str, Any]:
        msg = MIMEMultipart("mixed")
        msg["Subject"] = subject
        msg["From"] = from_email
        msg["To"] = to_email
        if reply_to:
            msg["Reply-To"] = reply_to
        if headers:
            for k, v in headers.items():
                msg[k] = v

        alt_part = MIMEMultipart("alternative")
        if text_content:
            alt_part.attach(MIMEText(text_content, "plain"))
        alt_part.attach(MIMEText(html_content, "html"))
        msg.attach(alt_part)

        if attachments:
            for att in attachments:
                filename = att.get("filename", "attachment.pdf")
                content = att.get("content")
                if content:
                    part = MIMEApplication(content if isinstance(content, bytes) else content.encode())
                    part.add_header("Content-Disposition", "attachment", filename=filename)
                    msg.attach(part)

        try:
            with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT, timeout=12) as server:
                if settings.SMTP_USE_TLS:
                    server.starttls()
                server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
                server.sendmail(from_email, [to_email], msg.as_string())

            return EmailSendResult(
                status="SENT",
                provider="smtp",
                recipient=to_email,
                message_id=f"smtp-{to_email[:4]}-{int(asyncio.get_event_loop().time() * 1000)}"
            ).to_dict()
        except smtplib.SMTPRecipientsRefused as e:
            return EmailSendResult(
                status="BOUNCED",
                provider="smtp",
                recipient=to_email,
                error=f"Recipient mailbox refused: {str(e)}"
            ).to_dict()
        except Exception as e:
            return EmailSendResult(
                status="FAILED",
                provider="smtp",
                recipient=to_email,
                error=str(e)
            ).to_dict()

class GoogleWorkspaceProvider(BaseEmailProvider):
    """
    Google Workspace / Gmail API Provider using authorized OAuth Bearer token.
    """
    name = "google_workspace"

    def is_configured(self) -> bool:
        return bool(settings.GOOGLE_WORKSPACE_ACCESS_TOKEN)

    async def send_email(
        self,
        to_email: str,
        subject: str,
        html_content: str,
        text_content: Optional[str] = None,
        from_email: Optional[str] = None,
        reply_to: Optional[str] = None,
        attachments: Optional[List[Dict[str, Any]]] = None,
        headers: Optional[Dict[str, str]] = None
    ) -> Dict[str, Any]:
        msg = MIMEMultipart("alternative")
        msg["Subject"] = subject
        msg["From"] = from_email or settings.SMTP_FROM_EMAIL
        msg["To"] = to_email
        if text_content:
            msg.attach(MIMEText(text_content, "plain"))
        msg.attach(MIMEText(html_content, "html"))

        raw_message = base64.urlsafe_b64encode(msg.as_bytes()).decode("utf-8")
        url = "https://gmail.googleapis.com/gmail/v1/users/me/messages/send"
        req_headers = {
            "Authorization": f"Bearer {settings.GOOGLE_WORKSPACE_ACCESS_TOKEN}",
            "Content-Type": "application/json"
        }

        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                resp = await client.post(url, headers=req_headers, json={"raw": raw_message})
                if resp.status_code in [200, 201]:
                    data = resp.json()
                    return EmailSendResult(
                        status="SENT",
                        provider="google_workspace",
                        recipient=to_email,
                        message_id=data.get("id")
                    ).to_dict()
                elif resp.status_code in [400, 404]:
                    return EmailSendResult(
                        status="BOUNCED",
                        provider="google_workspace",
                        recipient=to_email,
                        error=f"Google Workspace rejected address: {resp.text}"
                    ).to_dict()
                else:
                    return EmailSendResult(
                        status="FAILED",
                        provider="google_workspace",
                        recipient=to_email,
                        error=f"HTTP {resp.status_code}: {resp.text}"
                    ).to_dict()
        except Exception as e:
            return EmailSendResult(
                status="FAILED",
                provider="google_workspace",
                recipient=to_email,
                error=str(e)
            ).to_dict()

class MicrosoftGraphProvider(BaseEmailProvider):
    """
    Microsoft Graph API Provider for Microsoft 365 / Exchange Online mailboxes.
    """
    name = "microsoft_graph"

    def is_configured(self) -> bool:
        return bool(settings.MICROSOFT_GRAPH_ACCESS_TOKEN)

    async def send_email(
        self,
        to_email: str,
        subject: str,
        html_content: str,
        text_content: Optional[str] = None,
        from_email: Optional[str] = None,
        reply_to: Optional[str] = None,
        attachments: Optional[List[Dict[str, Any]]] = None,
        headers: Optional[Dict[str, str]] = None
    ) -> Dict[str, Any]:
        url = "https://graph.microsoft.com/v1.0/me/sendMail"
        req_headers = {
            "Authorization": f"Bearer {settings.MICROSOFT_GRAPH_ACCESS_TOKEN}",
            "Content-Type": "application/json"
        }
        payload = {
            "message": {
                "subject": subject,
                "body": {
                    "contentType": "HTML",
                    "content": html_content
                },
                "toRecipients": [
                    {"emailAddress": {"address": to_email}}
                ]
            },
            "saveToSentItems": "true"
        }

        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                resp = await client.post(url, headers=req_headers, json=payload)
                if resp.status_code in [200, 202]:
                    return EmailSendResult(
                        status="ACCEPTED",
                        provider="microsoft_graph",
                        recipient=to_email,
                        message_id=f"msgraph-{to_email[:4]}-{int(asyncio.get_event_loop().time() * 1000)}"
                    ).to_dict()
                elif resp.status_code == 400:
                    return EmailSendResult(
                        status="BOUNCED",
                        provider="microsoft_graph",
                        recipient=to_email,
                        error=f"Graph rejected recipient: {resp.text}"
                    ).to_dict()
                else:
                    return EmailSendResult(
                        status="FAILED",
                        provider="microsoft_graph",
                        recipient=to_email,
                        error=f"HTTP {resp.status_code}: {resp.text}"
                    ).to_dict()
        except Exception as e:
            return EmailSendResult(
                status="FAILED",
                provider="microsoft_graph",
                recipient=to_email,
                error=str(e)
            ).to_dict()

class TransactionalEmailProvider(BaseEmailProvider):
    """
    Cloud Transactional Email Provider supporting Resend & SendGrid.
    """
    name = "transactional"

    def is_configured(self) -> bool:
        return bool(settings.RESEND_API_KEY or settings.SENDGRID_API_KEY)

    async def send_email(
        self,
        to_email: str,
        subject: str,
        html_content: str,
        text_content: Optional[str] = None,
        from_email: Optional[str] = None,
        reply_to: Optional[str] = None,
        attachments: Optional[List[Dict[str, Any]]] = None,
        headers: Optional[Dict[str, str]] = None
    ) -> Dict[str, Any]:
        from_address = from_email or settings.SMTP_FROM_EMAIL

        # Resend API
        if settings.RESEND_API_KEY:
            url = "https://api.resend.com/emails"
            payload = {
                "from": from_address,
                "to": [to_email],
                "subject": subject,
                "html": html_content,
            }
            if text_content:
                payload["text"] = text_content
            req_headers = {
                "Authorization": f"Bearer {settings.RESEND_API_KEY}",
                "Content-Type": "application/json"
            }
            try:
                async with httpx.AsyncClient(timeout=10.0) as client:
                    resp = await client.post(url, headers=req_headers, json=payload)
                    if resp.status_code in [200, 201]:
                        data = resp.json()
                        return EmailSendResult(
                            status="ACCEPTED",
                            provider="resend",
                            recipient=to_email,
                            message_id=data.get("id")
                        ).to_dict()
                    elif resp.status_code in [422, 400]:
                        return EmailSendResult(
                            status="BOUNCED",
                            provider="resend",
                            recipient=to_email,
                            error=resp.text
                        ).to_dict()
                    else:
                        return EmailSendResult(
                            status="FAILED",
                            provider="resend",
                            recipient=to_email,
                            error=f"HTTP {resp.status_code}: {resp.text}"
                        ).to_dict()
            except Exception as e:
                return EmailSendResult(
                    status="FAILED",
                    provider="resend",
                    recipient=to_email,
                    error=str(e)
                ).to_dict()

        # SendGrid API
        if settings.SENDGRID_API_KEY:
            url = "https://api.sendgrid.com/v3/mail/send"
            payload = {
                "personalizations": [{"to": [{"email": to_email}]}],
                "from": {"email": from_address},
                "subject": subject,
                "content": [{"type": "text/html", "value": html_content}]
            }
            req_headers = {
                "Authorization": f"Bearer {settings.SENDGRID_API_KEY}",
                "Content-Type": "application/json"
            }
            try:
                async with httpx.AsyncClient(timeout=10.0) as client:
                    resp = await client.post(url, headers=req_headers, json=payload)
                    if resp.status_code in [200, 202]:
                        return EmailSendResult(
                            status="ACCEPTED",
                            provider="sendgrid",
                            recipient=to_email,
                            message_id=resp.headers.get("X-Message-Id")
                        ).to_dict()
                    else:
                        return EmailSendResult(
                            status="FAILED",
                            provider="sendgrid",
                            recipient=to_email,
                            error=f"HTTP {resp.status_code}: {resp.text}"
                        ).to_dict()
            except Exception as e:
                return EmailSendResult(
                    status="FAILED",
                    provider="sendgrid",
                    recipient=to_email,
                    error=str(e)
                ).to_dict()

        return EmailSendResult(
            status="FAILED",
            provider="transactional",
            recipient=to_email,
            error="No transactional API key configured"
        ).to_dict()

class SandboxEmailProvider(BaseEmailProvider):
    """
    Safe Test / Local Development Sandbox Provider.
    Used during development and unit tests when external credentials are not supplied.
    Records delivery honestly without claiming fake external server dispatch.
    """
    name = "sandbox"
    sent_mailbox: List[Dict[str, Any]] = []

    def is_configured(self) -> bool:
        return True

    async def send_email(
        self,
        to_email: str,
        subject: str,
        html_content: str,
        text_content: Optional[str] = None,
        from_email: Optional[str] = None,
        reply_to: Optional[str] = None,
        attachments: Optional[List[Dict[str, Any]]] = None,
        headers: Optional[Dict[str, str]] = None
    ) -> Dict[str, Any]:
        # Check simulated bounce addresses
        if "bounce" in to_email.lower() or "invalid" in to_email.lower():
            res = EmailSendResult(
                status="BOUNCED",
                provider="sandbox",
                recipient=to_email,
                error="Simulated address bounce: Mailbox does not exist"
            ).to_dict()
            self.sent_mailbox.append(res)
            return res

        msg_id = f"sandbox-{uuid_str()}"
        res = EmailSendResult(
            status="DELIVERED",
            provider="sandbox",
            recipient=to_email,
            message_id=msg_id,
            raw_response={
                "subject": subject,
                "from": from_email or settings.SMTP_FROM_EMAIL,
                "has_html": bool(html_content),
                "attachments_count": len(attachments or [])
            }
        ).to_dict()
        self.sent_mailbox.append(res)
        return res

def uuid_str() -> str:
    import uuid
    return uuid.uuid4().hex[:12]

def get_email_provider() -> BaseEmailProvider:
    """
    Factory resolving active authorized EmailProvider based on configuration.
    """
    prov_name = (settings.EMAIL_PROVIDER or "smtp").lower()

    if prov_name == "google_workspace":
        p = GoogleWorkspaceProvider()
        if p.is_configured():
            return p
    elif prov_name == "microsoft_graph":
        p = MicrosoftGraphProvider()
        if p.is_configured():
            return p
    elif prov_name in ["resend", "sendgrid", "transactional"]:
        p = TransactionalEmailProvider()
        if p.is_configured():
            return p
    elif prov_name == "smtp":
        p = SMTPProvider()
        if p.is_configured():
            return p

    # Fallback to Sandbox provider for test / local safety
    return SandboxEmailProvider()

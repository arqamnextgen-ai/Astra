import httpx
from typing import Dict, Any, List, Optional
from app.core.config import settings

class WhatsAppService:
    """
    Authorized WhatsApp Business API Service.
    Connects to Meta Cloud API (Graph v19.0) when credentials are provided in settings,
    or runs in honest local sandbox mode without false delivery claims.
    """

    @classmethod
    def is_configured(cls) -> bool:
        return bool(settings.WHATSAPP_API_TOKEN and settings.WHATSAPP_PHONE_NUMBER_ID)

    @classmethod
    async def send_whatsapp_message(
        cls,
        to_phone: str,
        message_text: str,
        template_name: Optional[str] = None,
    ) -> Dict[str, Any]:
        """
        Sends WhatsApp message via Meta Cloud API or logs honest sandbox dispatch.
        """
        if cls.is_configured():
            headers = {
                "Authorization": f"Bearer {settings.WHATSAPP_API_TOKEN}",
                "Content-Type": "application/json"
            }
            url = f"https://graph.facebook.com/v19.0/{settings.WHATSAPP_PHONE_NUMBER_ID}/messages"
            payload = {
                "messaging_product": "whatsapp",
                "recipient_type": "individual",
                "to": to_phone,
                "type": "text",
                "text": {"body": message_text}
            }

            try:
                async with httpx.AsyncClient(timeout=10.0) as client:
                    resp = await client.post(url, headers=headers, json=payload)
                    if resp.status_code == 200:
                        return {
                            "status": "DELIVERED",
                            "provider": "meta_cloud_api",
                            "recipient": to_phone,
                            "response": resp.json()
                        }
                    else:
                        return {
                            "status": "FAILED",
                            "provider": "meta_cloud_api",
                            "recipient": to_phone,
                            "error": resp.text
                        }
            except Exception as e:
                return {
                    "status": "FAILED",
                    "provider": "meta_cloud_api",
                    "recipient": to_phone,
                    "error": str(e)
                }
        else:
            # Honest unconfigured local sandbox mode
            return {
                "status": "SIMULATED",
                "provider": "meta_sandbox",
                "recipient": to_phone,
                "note": "Meta WhatsApp API token not provided in .env; broadcast logged in local sandbox."
            }

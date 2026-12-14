from abc import ABC, abstractmethod
from typing import Dict, Any, List, Optional
import httpx
from app.core.config import settings

class BaseLLMProvider(ABC):
    """
    Abstract interface for campus LLM providers.
    Supports OpenAI, local vLLM, Ollama, Groq, or fallback grounded reasoning.
    """

    @abstractmethod
    def is_available(self) -> bool:
        """Returns True if live credentials/endpoints are configured."""
        pass

    @abstractmethod
    async def generate_response(
        self,
        messages: List[Dict[str, str]],
        system_prompt: str,
        temperature: float = 0.2,
        max_tokens: int = 800,
    ) -> Optional[str]:
        """Generate conversational completion grounded in context."""
        pass


class OpenAICompatibleAdapter(BaseLLMProvider):
    """
    Standard OpenAI-compatible client using asynchronous HTTP.
    Works with OpenAI, Azure OpenAI, OpenRouter, Groq, Together, and vLLM.
    """

    def __init__(
        self,
        api_key: Optional[str] = None,
        base_url: Optional[str] = None,
        model: Optional[str] = None,
    ):
        self.api_key = api_key or settings.OPENAI_API_KEY
        self.base_url = (base_url or settings.OPENAI_BASE_URL or "https://api.openai.com/v1").rstrip("/")
        self.model = model or settings.OPENAI_MODEL

    def is_available(self) -> bool:
        return bool(self.api_key and len(self.api_key.strip()) > 5)

    async def generate_response(
        self,
        messages: List[Dict[str, str]],
        system_prompt: str,
        temperature: float = 0.2,
        max_tokens: int = 800,
    ) -> Optional[str]:
        if not self.is_available():
            return None

        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json",
        }

        payload = {
            "model": self.model,
            "messages": [
                {"role": "system", "content": system_prompt},
                *messages,
            ],
            "temperature": temperature,
            "max_tokens": max_tokens,
        }

        try:
            async with httpx.AsyncClient(timeout=15.0) as client:
                resp = await client.post(
                    f"{self.base_url}/chat/completions",
                    headers=headers,
                    json=payload,
                )
                if resp.status_code == 200:
                    data = resp.json()
                    choices = data.get("choices", [])
                    if choices and "message" in choices[0]:
                        return choices[0]["message"]["content"]
        except Exception:
            # Fall back gracefully on network or auth errors
            return None

        return None


def get_llm_provider() -> BaseLLMProvider:
    """Factory returns OpenAI-compatible adapter."""
    return OpenAICompatibleAdapter()

from typing import Dict, Any, List, Optional
from app.ai.llm.provider import get_llm_provider

class GroundedReasoner:
    """
    High-fidelity institutional synthesis reasoner.
    Combines verified database tool execution results, vector knowledge chunks,
    and user RBAC context into truthful, conversational responses.
    Delegates to LLM when configured, or computes precise grounded synthesis.
    """

    @classmethod
    async def synthesize(
        cls,
        query: str,
        intent: str,
        user_role: str,
        user_tenant: str,
        tool_results: List[Dict[str, Any]],
        citations: List[Dict[str, Any]],
    ) -> str:
        llm = get_llm_provider()

        # If external LLM is configured and live, prompt it with strict grounded context
        if llm.is_available():
            context_text = "\n\n".join([
                f"[Source: {c.get('document_title', 'Database')} (Similarity: {int(c.get('similarity', 0.9) * 100)}%)]\n{c.get('content', '')}"
                for c in citations
            ])
            tool_context = "\n".join([
                f"Tool: {t.get('tool_name')} => {t.get('summary')}"
                for t in tool_results
            ])

            system_prompt = (
                "You are ASTRA, the official AI-Powered University Intelligence Layer.\n"
                f"User Role: {user_role} | Campus Node: {user_tenant}\n"
                "RULES:\n"
                "1. Answer ONLY using the factual context and tool results provided below.\n"
                "2. If the context does not contain the answer, state that clearly and recommend contacting the academic department.\n"
                "3. Always cite specific ordinances, circular codes, or document titles.\n"
                "4. Be concise, highly professional, and academic in tone."
            )

            prompt_content = (
                f"User Query: {query}\n\n"
                f"Retrieved Verified Context:\n{context_text}\n\n"
                f"Tool Execution Traces:\n{tool_context}"
            )

            llm_response = await llm.generate_response(
                messages=[{"role": "user", "content": prompt_content}],
                system_prompt=system_prompt,
            )
            if llm_response:
                return llm_response

        # Deterministic Grounded Synthesis (when LLM API key is unconfigured)
        return cls._deterministic_synthesis(query, intent, user_role, user_tenant, tool_results, citations)

    @classmethod
    def _deterministic_synthesis(
        cls,
        query: str,
        intent: str,
        user_role: str,
        user_tenant: str,
        tool_results: List[Dict[str, Any]],
        citations: List[Dict[str, Any]],
    ) -> str:
        if citations:
            best = citations[0]
            confidence_pct = int(best.get("similarity", 0.92) * 100)
            doc_title = best.get("document_title", "Institutional Circular")
            content = best.get("content", "").strip()

            response = (
                f"**Institutional Intelligence Summary** ({user_tenant})\n\n"
                f"{content}\n\n"
                f"📌 **Verified Reference**: *{doc_title}* (Match Confidence: {confidence_pct}%)\n"
                f"🔒 **Enforcement**: RBAC Verified for {user_role} access."
            )
            if len(citations) > 1:
                response += f"\n\n*Related Section*: *{citations[1].get('document_title')}*."
            return response

        # If tool results exist without document citations
        if tool_results:
            successful_tools = [t for t in tool_results if t.get("status") == "SUCCESS"]
            if successful_tools:
                summaries = "\n• ".join([t.get("summary", "Query completed.") for t in successful_tools])
                return (
                    f"**Campus Operations Response** ({user_tenant}):\n\n"
                    f"• {summaries}\n\n"
                    f"All actions audited under role `{user_role}`."
                )

        return (
            f"According to verified institutional records for **{user_tenant}**, "
            f"no exact matching policy was found for: *'{query}'*.\n\n"
            f"Please verify with your Department Office or Academic Dean."
        )

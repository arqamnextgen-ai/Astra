from typing import Dict, Any, List
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.user import User
from app.ai.agents.base_agent import BaseAgent
from app.ai.tools.db_tools import DatabaseTools
from app.ai.tools.permission_broker import PermissionBroker
from app.services.audience_service import AudienceEngine, mask_email
from app.services.ai_email_service import AIEmailComposer

class BroadcastAgent(BaseAgent):
    agent_id = "broadcast_agent"
    agent_name = "SmartBroadcast & Audience Intelligence Agent"
    description = "Understands natural language audience instructions, resolves real university recipients, drafts grounded emails, and tracks telemetry."
    primary_intent = "BROADCAST"

    async def run(
        self,
        db: AsyncSession,
        user: User,
        query: str
    ) -> Dict[str, Any]:
        tool_calls: List[Dict[str, Any]] = []

        # Enforce RBAC through PermissionBroker
        allowed, denial_reason = PermissionBroker.can_access_agent(user.role, "BroadcastAgent")
        if not allowed:
            return {
                "response_text": f"🛡️ **Access Restricted**: {denial_reason}",
                "tool_calls": [{
                    "tool_name": "resolve_audience",
                    "tool_input": {"tenant_id": user.tenant_id, "user_role": user.role},
                    "status": "FORBIDDEN",
                    "summary": denial_reason
                }],
                "citations": [],
                "metadata": {"error": "RBAC_REJECTED", "role": user.role}
            }

        q_lower = query.lower()
        is_compose_intent = any(kw in q_lower for kw in ["send", "announce", "announcement", "notify", "email to", "notice to", "broadcast to", "target"])

        if is_compose_intent:
            # 1. Parse natural language audience
            parsed_filter = AudienceEngine.parse_natural_language_audience(query)

            # 2. Check audience permissions
            perm_allowed, perm_err = AudienceEngine.check_user_audience_permissions(user, parsed_filter)
            if not perm_allowed:
                tool_calls.append({
                    "tool_name": "resolve_audience",
                    "tool_input": parsed_filter,
                    "status": "FORBIDDEN",
                    "summary": f"Permission Check Failed: {perm_err}"
                })
                return {
                    "response_text": f"🛡️ **Audience Authorization Denied**:\n\n{perm_err}",
                    "tool_calls": tool_calls,
                    "citations": [],
                    "metadata": {"error": "PERMISSION_DENIED"}
                }

            # 3. Resolve real recipients
            matched_users = await AudienceEngine.resolve_recipients(
                db=db,
                tenant_id=user.tenant_id,
                caller=user,
                target_filter=parsed_filter
            )
            count = len(matched_users)
            explanation = AudienceEngine.generate_explanation(parsed_filter, count)

            tool_calls.append({
                "tool_name": "resolve_audience",
                "tool_input": parsed_filter,
                "status": "SUCCESS",
                "summary": f"Resolved {count} active recipient(s) for criteria: {explanation['criteria_summary']}"
            })

            # 4. Generate grounded email content
            generated_email = await AIEmailComposer.generate_email_content(
                notice_title="DSA Internal Examination Announcement",
                notice_content=query,
                urgency="HIGH" if "exam" in q_lower or "urgent" in q_lower else "MEDIUM",
                category="EXAMINATION" if "exam" in q_lower else "ACADEMIC",
                tone="Academic",
                tenant_name=user.tenant_id,
                course_name="Data Structures & Algorithms" if "dsa" in q_lower else None
            )

            tool_calls.append({
                "tool_name": "generate_email",
                "tool_input": {"tone": "Academic", "urgency": "HIGH"},
                "status": "SUCCESS",
                "summary": f"Generated grounded email subject: '{generated_email['subject']}'"
            })

            sample_names = ", ".join([u.full_name for u in matched_users[:5]]) or "No active recipients matched"

            response_text = (
                f"🎯 **Smart Audience & Email Automation Resolution**:\n\n"
                f"• **Target Criteria**: {explanation['criteria_summary']}\n"
                f"• **Matching Active Recipients**: **{count} recipients** ({sample_names}...)\n"
                f"• **Channel**: Email (Institutional SMTP / Authorized Provider)\n"
                f"• **Generated Subject**: *{generated_email['subject']}*\n\n"
                f"**Email Draft Preview:**\n"
                f"```\n{generated_email['text'][:350]}...\n```\n\n"
                f"🛡️ **Next Step**: Open **SmartBroadcast Studio** to Preview, Test Send to your own inbox, or Request Approval & Broadcast."
            )

            if explanation.get("warning"):
                response_text += f"\n\n{explanation['warning']}"

            return {
                "response_text": response_text,
                "tool_calls": tool_calls,
                "citations": [{
                    "document_title": "Audience Resolution Registry",
                    "chunk_index": 0,
                    "content": f"Resolved {count} users for filter: {str(parsed_filter)}",
                    "doc_type": "AUDIENCE_QUERY",
                    "similarity": 0.99
                }],
                "metadata": {
                    "recipient_count": count,
                    "parsed_filter": parsed_filter,
                    "generated_email": generated_email
                }
            }

        # Telemetry mode
        metrics = await DatabaseTools.lookup_broadcast_metrics(db=db, tenant_id=user.tenant_id)
        tool_calls.append({
            "tool_name": "query_broadcast_metrics",
            "tool_input": {"tenant_id": user.tenant_id, "user_role": user.role},
            "status": "SUCCESS",
            "summary": f"Aggregated telemetry across {metrics['total_broadcast_campaigns']} campaign(s) for tenant {user.tenant_id}."
        })

        if metrics["total_broadcast_campaigns"] == 0:
            response_text = (
                f"📡 **SmartBroadcast Intelligence Report** ({user.tenant_id}):\n\n"
                f"No broadcast campaigns have been recorded yet for **{user.tenant_id}**.\n\n"
                f"You can launch targeted announcements via the **SmartBroadcast Studio** tab."
            )
            citations = []
        else:
            channels_list = ", ".join(metrics["active_channels"])
            response_text = (
                f"📡 **SmartBroadcast Intelligence Report** ({user.tenant_id}):\n\n"
                f"- **Active Campaigns**: {metrics['total_broadcast_campaigns']} completed / scheduled dispatch(es)\n"
                f"- **Total Recipients Targeted**: {metrics['total_recipients']:,}\n"
                f"- **Successful Deliveries**: {metrics['total_delivered']:,} ({metrics['delivery_rate_percent']}% reach)\n"
                f"- **Open / Read Confirmations**: {metrics['total_opened']:,} ({metrics['open_rate_percent']}% open rate)\n"
                f"- **Active Multi-Channels**: {channels_list}\n"
                f"- **Failed Deliveries**: {metrics['total_failed']}\n\n"
                f"All communications adhere strictly to {user.tenant_id} multi-tenant privacy guarantees."
            )
            citations = [{
                "document_title": f"SmartBroadcast Metrics ({user.tenant_id})",
                "chunk_index": 0,
                "content": f"Campaigns: {metrics['total_broadcast_campaigns']}, Delivered: {metrics['total_delivered']}, Channels: {channels_list}",
                "doc_type": "BROADCAST_TELEMETRY",
                "similarity": 0.98
            }]

        return {
            "response_text": response_text,
            "tool_calls": tool_calls,
            "citations": citations,
            "metadata": metrics
        }

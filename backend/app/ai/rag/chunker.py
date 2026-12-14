import re
from typing import List, Dict, Any

class RecursiveSemanticChunker:
    def __init__(self, target_chunk_size: int = 600, chunk_overlap: int = 100):
        self.target_chunk_size = target_chunk_size
        self.chunk_overlap = chunk_overlap

    def chunk_document(self, parsed_pages: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """
        Takes list of extracted pages from MultimodalDocumentParser and produces
        semantically coherent chunks preserving page numbers and section context.
        """
        all_chunks = []
        global_chunk_index = 0

        for page in parsed_pages:
            page_num = page["page_number"]
            page_text = page["text"]

            # Split into paragraphs first
            paragraphs = [p.strip() for p in re.split(r'\n\s*\n', page_text) if p.strip()]
            
            current_chunk = ""
            for p in paragraphs:
                if len(current_chunk) + len(p) <= self.target_chunk_size:
                    current_chunk += ("\n\n" + p if current_chunk else p)
                else:
                    if current_chunk:
                        all_chunks.append({
                            "chunk_index": global_chunk_index,
                            "page_number": page_num,
                            "content": current_chunk.strip(),
                            "metadata": {
                                "page": page_num,
                                "char_length": len(current_chunk.strip())
                            }
                        })
                        global_chunk_index += 1
                        # Retain overlap from end of current chunk
                        overlap_text = current_chunk[-self.chunk_overlap:] if len(current_chunk) > self.chunk_overlap else ""
                        current_chunk = overlap_text + "\n" + p
                    else:
                        # Single paragraph exceeds target chunk size -> split into sentences
                        sentences = re.split(r'(?<=[.!?])\s+', p)
                        sub_chunk = ""
                        for s in sentences:
                            if len(sub_chunk) + len(s) <= self.target_chunk_size:
                                sub_chunk += (" " + s if sub_chunk else s)
                            else:
                                if sub_chunk:
                                    all_chunks.append({
                                        "chunk_index": global_chunk_index,
                                        "page_number": page_num,
                                        "content": sub_chunk.strip(),
                                        "metadata": {
                                            "page": page_num,
                                            "char_length": len(sub_chunk.strip())
                                        }
                                    })
                                    global_chunk_index += 1
                                sub_chunk = s
                        current_chunk = sub_chunk

            if current_chunk.strip():
                all_chunks.append({
                    "chunk_index": global_chunk_index,
                    "page_number": page_num,
                    "content": current_chunk.strip(),
                    "metadata": {
                        "page": page_num,
                        "char_length": len(current_chunk.strip())
                    }
                })
                global_chunk_index += 1

        return all_chunks

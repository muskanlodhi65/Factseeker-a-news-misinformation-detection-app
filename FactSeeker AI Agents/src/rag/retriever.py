import urllib.parse
import requests
from bs4 import BeautifulSoup
from langchain_core.documents import Document
from src.utils.preprocessing import TextPreprocessor
from src.utils.config import Config

# Safe import for FAISS to handle missing or broken local binary DLL installations
FAISS_AVAILABLE = True
try:
    from langchain_community.vectorstores import FAISS
    from langchain_community.docstore.in_memory import InMemoryDocstore
    import faiss
except (ImportError, OSError) as e:
    FAISS_AVAILABLE = False
    print(f"Warning: FAISS/Torch DLL loading failed: {e}. FAISS will not be available locally.")

class RAGRetriever:
    def __init__(self):
        print("Initializing Dynamic RAG Retriever...")
        self.preprocessor = TextPreprocessor()
        
        # Hardcoded trusted facts as a robust local safety net
        self.static_facts = [
            Document(page_content="The World Health Organization (WHO) states that vaccines are safe and effective.", metadata={"source": "StaticTrustedSource"}),
            Document(page_content="The Earth orbits the Sun, and it takes approximately 365.25 days to complete one orbit.", metadata={"source": "StaticTrustedSource"}),
            Document(page_content="Drinking water is essential for human survival.", metadata={"source": "StaticTrustedSource"}),
            Document(page_content="COVID-19 is caused by the SARS-CoV-2 virus.", metadata={"source": "StaticTrustedSource"}),
            Document(page_content="The capital of France is Paris.", metadata={"source": "StaticTrustedSource"})
        ]
        
        # Initialize default vector store if FAISS is available
        self.default_vector_store = None
        self.faiss_available = FAISS_AVAILABLE
        if self.faiss_available:
            try:
                self.dimension = 384
                self.index = faiss.IndexFlatL2(self.dimension)
                self.default_vector_store = FAISS(
                    embedding_function=self.preprocessor.model.encode,
                    index=self.index,
                    docstore=InMemoryDocstore(),
                    index_to_docstore_id={}
                )
                self.default_vector_store.add_documents(self.static_facts)
                print("✅ FAISS default database populated with 5 static facts.")
            except Exception as e:
                print(f"Failed to populate default FAISS database: {e}. Forcing FAISS offline.")
                self.faiss_available = False

    def _query_google_fact_check_api(self, query: str) -> list:
        """
        Query the official Google Fact Check Tools API if an API key is present.
        """
        if not Config.GOOGLE_API_KEY or "your_" in Config.GOOGLE_API_KEY:
            return []
            
        print("Retriever: Querying official Google Fact Check API...")
        try:
            url = "https://factchecktools.googleapis.com/v1alpha1/claims:search"
            params = {
                "query": query,
                "key": Config.GOOGLE_API_KEY,
                "languageCode": "en"
            }
            r = requests.get(url, params=params, timeout=10)
            if r.status_code == 200:
                res = r.json()
                claims = res.get("claims", [])
                documents = []
                for claim in claims:
                    text = claim.get("text", "")
                    claimant = claim.get("claimant", "Unknown")
                    reviews = claim.get("claimReview", [])
                    for review in reviews:
                        publisher = review.get("publisher", {}).get("name", "Fact Checker")
                        rating = review.get("textualRating", "Unverified")
                        review_url = review.get("url", "")
                        title = review.get("title", "")
                        
                        content = f"Claim: {text}\nClaimant: {claimant}\nFact-Check Verdict ({publisher}): {rating}\nDetails: {title}"
                        doc = Document(
                            page_content=content,
                            metadata={"source": publisher, "url": review_url}
                        )
                        documents.append(doc)
                print(f"Google Fact Check API: Found {len(documents)} matching facts.")
                return documents
        except Exception as e:
            print(f"Google Fact Check API failed: {e}")
        return []

    def _search_google_news_fact_checks(self, query: str) -> list:
        """
        Fetch dynamic fact check reviews from Google News RSS feed (completely keyless and highly reliable).
        """
        print(f"Retriever: Searching Google News RSS for: '{query} fact check'...")
        try:
            import feedparser
            search_query = f"{query} fact check"
            url = f"https://news.google.com/rss/search?q={urllib.parse.quote(search_query)}&hl=en-US&gl=US&ceid=US:en"
            
            feed = feedparser.parse(url)
            documents = []
            
            for entry in feed.entries[:10]:
                title = entry.get('title', '')
                summary = entry.get('summary', '')
                link = entry.get('link', '')
                
                # Extract publisher from title
                publisher = "Google News"
                if " - " in title:
                    parts = title.rsplit(" - ", 1)
                    title = parts[0]
                    publisher = parts[1]
                
                # Strip HTML from summary description
                soup = BeautifulSoup(summary, 'html.parser')
                clean_summary = soup.get_text().strip()
                
                content = f"Source ({publisher}): {title}\nSummary: {clean_summary}"
                doc = Document(
                    page_content=content,
                    metadata={"source": publisher, "url": link}
                )
                documents.append(doc)
                
            print(f"Google News RSS: Extracted {len(documents)} fact-check records.")
            return documents
        except Exception as e:
            print(f"Google News RSS search failed: {e}")
        return []

    def _search_duckduckgo_fact_checks(self, query: str) -> list:
        """
        Scrape DuckDuckGo search results keylessly for fact checks as a default robust fallback.
        """
        print(f"Retriever: Searching DuckDuckGo for: '{query} fact check'...")
        try:
            search_query = f"{query} fact check"
            url = f"https://html.duckduckgo.com/html/?q={urllib.parse.quote(search_query)}"
            headers = {
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
            }
            
            r = requests.get(url, headers=headers, timeout=10)
            if r.status_code != 200:
                print(f"DuckDuckGo search request failed with status code: {r.status_code}")
                return []
                
            soup = BeautifulSoup(r.text, 'html.parser')
            documents = []
            
            for div in soup.find_all('div', class_='result__body'):
                title_a = div.find('a', class_='result__a')
                snippet_a = div.find('a', class_='result__snippet')
                if title_a and snippet_a:
                    title = title_a.get_text().strip()
                    snippet = snippet_a.get_text().strip()
                    href = title_a.get('href', '')
                    
                    # Unescape DuckDuckGo redirection link
                    url = href
                    if "uddg=" in href:
                        try:
                            parsed_url = urllib.parse.urlparse(href)
                            query_params = urllib.parse.parse_qs(parsed_url.query)
                            if "uddg" in query_params:
                                url = query_params["uddg"][0]
                        except Exception:
                            pass
                            
                    # Extract domain name as publisher
                    publisher = "Web Source"
                    try:
                        parsed_domain = urllib.parse.urlparse(url).netloc
                        publisher = parsed_domain.replace("www.", "")
                    except Exception:
                        pass
                        
                    content = f"Source ({publisher}): {title}\nSummary: {snippet}"
                    doc = Document(
                        page_content=content,
                        metadata={"source": publisher, "url": url}
                    )
                    documents.append(doc)
            
            print(f"DuckDuckGo Web Search: Extracted {len(documents)} search results.")
            return documents
        except Exception as e:
            print(f"DuckDuckGo search failed: {e}")
        return []

    def _fallback_similarity_search(self, query: str, documents: list, k: int = 2) -> list:
        """
        Pure Python TF-IDF / keyword similarity matcher as a robust fallback.
        """
        print("Retriever: Running resilient Keyword-Overlap fallback matcher...")
        query_words = set(query.lower().split())
        stopwords = {"is", "the", "a", "an", "and", "or", "but", "to", "of", "in", "on", "at", "for", "with", "about"}
        filtered_query_words = query_words - stopwords
        if not filtered_query_words:
            filtered_query_words = query_words

        scored_docs = []
        for doc in documents:
            content_words = doc.page_content.lower().split()
            # Calculate keyword overlap score
            overlap = sum(1 for w in filtered_query_words if w in content_words)
            # Give slight weight boost to Snopes, PolitiFact, and trusted domains
            if any(trusted in doc.page_content.lower() for trusted in ["snopes", "politifact", "factcheck", "bbc", "reuters"]):
                overlap *= 1.3
                
            score = overlap / (len(content_words) + 1)
            scored_docs.append((score, doc))
            
        scored_docs.sort(key=lambda x: x[0], reverse=True)
        return [doc for score, doc in scored_docs[:k]]

    def retrieve(self, query: str, k: int = 2):
        """
        Dynamically retrieve fact check evidence from the web for a query.
        Falls back to local static knowledge base if offline or errors occur.
        """
        print(f"\n--- Dynamic Retrieval Stage for: '{query}' ---")
        
        # 1. Try Google Fact Check API first (requires key)
        web_docs = self._query_google_fact_check_api(query)
        
        # 2. Try Google News RSS search (keyless, highly reliable)
        if not web_docs:
            web_docs = self._search_google_news_fact_checks(query)
            
        # 3. Try DuckDuckGo keyless search fallback if both previous failed
        if not web_docs:
            web_docs = self._search_duckduckgo_fact_checks(query)
            
        # 3. Process retrieved dynamic documents
        if web_docs:
            if self.faiss_available and self.preprocessor.model is not None:
                try:
                    print(f"Building temporary local FAISS vector store for {len(web_docs)} web facts...")
                    temp_index = faiss.IndexFlatL2(self.dimension)
                    temp_vector_store = FAISS(
                        embedding_function=self.preprocessor.model.encode,
                        index=temp_index,
                        docstore=InMemoryDocstore(),
                        index_to_docstore_id={}
                    )
                    temp_vector_store.add_documents(web_docs)
                    
                    print("Performing similarity search on dynamic FAISS index...")
                    results = temp_vector_store.similarity_search(query, k=k)
                    return results
                except Exception as e:
                    print(f"FAISS indexing failed: {e}. Falling back to Keyword similarity...")
            
            # Pure Python fallback for dynamic search docs
            return self._fallback_similarity_search(query, web_docs, k=k)

        # 4. Final Mock Safety Fallback
        print("No dynamic facts retrieved. Falling back to default static trusted facts...")
        if self.faiss_available and self.default_vector_store is not None:
            return self.default_vector_store.similarity_search(query, k=k)
        else:
            return self._fallback_similarity_search(query, self.static_facts, k=k)

if __name__ == "__main__":
    retriever = RAGRetriever()
    
    # Test queries
    test_queries = [
        "Is the earth flat?",
        "Do vaccines cure cancer?"
    ]
    
    for q in test_queries:
        docs = retriever.retrieve(q)
        print(f"\nResults for '{q}':")
        for i, doc in enumerate(docs, 1):
            print(f"\nFact {i}:")
            print(f"Source: {doc.metadata.get('source')} (URL: {doc.metadata.get('url')})")
            print(f"Content:\n{doc.page_content}")

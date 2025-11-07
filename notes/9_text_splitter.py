from langchain.text_splitter import CharacterTextSplitter, RecursiveCharacterTextSplitter, Language, SemanticChunker
from langchain_community.document_loaders import PyPDFLoader
from langchain_openai.embeddings import OpenAIEmbeddings

text = """
India is a diverse and vast nation, rich in history, culture, and natural beauty, located in South Asia. It is the world's largest democracy, with a population that is united despite its incredible diversity in languages, religions, and customs. Geographically, the country features a wide range of landscapes, from the Himalayan mountains in the north to the tropical forests in the northeast, and is surrounded by oceans on three sides.
"""

loader = PyPDFLoader('./files/dl-curriculum.pdf')
docs = loader.load()

# length based
splitter = CharacterTextSplitter(
    chunk_size=100,
    chunk_overlap=0,
    separator=''
)

# text structured base
splitter = RecursiveCharacterTextSplitter(
    chunk_size=100,
    chunk_overlap=0,
)

# markdown splitting
splitter = RecursiveCharacterTextSplitter.from_language(
    language=Language.MARKDOWN,
    chunk_size=200,
    chunk_overlap=0,
)

# python code splitter
splitter = RecursiveCharacterTextSplitter.from_language(
    language=Language.PYTHON,
    chunk_size=300,
    chunk_overlap=0,
)

# semantic meaning based
splitter = SemanticChunker(
    OpenAIEmbeddings(), breakpoint_threshold_type="standard_deviation",
    breakpoint_threshold_amount=3
)
result_text = splitter.create_documents([text])

result_docs = splitter.split_text(docs)
print(result_docs)

result_text = splitter.split_text(text)
print(result_text)
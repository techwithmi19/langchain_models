from langchain_community.document_loaders import WebBaseLoader
from langchain_openai import ChatOpenAI
from langchain_core.output_parsers import StrOutputParser
from langchain_core.prompts import PromptTemplate
from dotenv import load_dotenv
from langchain.llms import Cohere


load_dotenv()

prompt = PromptTemplate(
    template="Answer the following question \n {question} from the following text - \n {text}",
    input_variables=['question', 'text']
)

parser = StrOutputParser()

model = Cohere()

url = 'https://arize.com/blog/nvidias-small-language-models-are-the-future-of-agentic-ai-paper/'

loader = WebBaseLoader(url)

docs = loader.load()

chain = prompt | model | parser
result = chain.invoke({'question': 'can you summarize this?', 'text': docs[0].page_content})
print(result)

# print(len(docs))
# print(docs[0].page_content)
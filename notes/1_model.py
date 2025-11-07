from langchain_openai import OpenAI, ChatOpenAI
from langchain_anthropic import ChatAnthropic
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_huggingface import ChatHuggingFace, HuggingFaceEndpoint, HuggingFacePipeline
from dotenv import load_dotenv

import os
os.environ['HF_HOME'] = 'D:/huggingface_cache'

load_dotenv()

# sample model calling
llm = OpenAI(model='gpt-3.5-turbo-instruct')
result = llm.invoke("What is the capital of India")

# chat model open AI
model = ChatOpenAI(model='gpt-4', temperature=0, max_completion_tokens=10)
result = model.invoke('Suggest me 5 indian male names')

# chat model Anthropic
model = ChatAnthropic(model='claude-3.5-sonnet-20241022')
result = model.invoke('What is the capital of India')

# chat model Google
model = ChatGoogleGenerativeAI(model='gemini-2.5-pro')
result = model.invoke('What is the capital of India')

# chat model Hugging Face
llm = HuggingFaceEndpoint(
    repo_id='TinyLlama/TinyLlama-1.1B-Chat-v1.0',
    task='text-generation'
)
model = ChatHuggingFace(llm=llm)
result = model.invoke('What is the capital of India')

# chat model Hugging Face local
llm = HuggingFacePipeline.from_model_id(
    model_id='TinyLlama/TinyLlama-1.1B-Chat-v1.0',
    task='text-generation',
    pipeline_kwargs=dict(
        temperature=0.5,
        max_new_tokens=100
    )
)
model = ChatHuggingFace(llm = llm)
result = model.invoke('What is the capital of India')

print(result)
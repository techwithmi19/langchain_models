from langchain_openai import ChatOpenAI
from langchain_core.prompts import PromptTemplate, load_prompt
from dotenv import load_dotenv

# load all keys
load_dotenv()

# model creation
model = ChatOpenAI()

# 1 without Prompt Template (issue is we can not give input dynamically)
result = model.invoke('what is the capital of india?')
print(result.content)

# 2 with Prompt Template (we can give input dynamically)
template = PromptTemplate(
    template='what is the capital of {country}',
    input_variables=['country']
)
prompt = template.invoke({'country':'India'})
result = model.invoke(prompt)
print(result.content)

# 3 no need to call invoke function each time (one for Prompt Template and again for model)
template = PromptTemplate(
    template='what is the capital of {country}',
    input_variables=['country']
)
chain = template | model
result = chain.invoke({'country': 'India'})
print(result.content)

# 4 Template generation(save in the directory), input_variables it automatically create in the json file
template = PromptTemplate(
    template="""
    what is the capital of {country}?
    """
)
template.save('template.json')
# Load the saved template
template = load_prompt('template.json')
chain = template | model
result = chain.invoke({'country': 'India'})
print(result.content)
from langchain_openai import ChatOpenAI
from langchain_core.prompts import PromptTemplate
from langchain_core.output_parsers import StrOutputParser
from dotenv import load_dotenv
from langchain.schema.runnable import RunnableSequence, RunnableBranch, RunnablePassthrough, RunnableParallel, RunnableLambda

load_dotenv()
model = ChatOpenAI()
parser = StrOutputParser()

prompt1 = PromptTemplate(
    template="Write a joke about {topic}",
    input_variables=['topic']
)
prompt2 = PromptTemplate(
    template="Explain the following joke - {text}",
    input_variables=['text']
)

# RunnableSequence
chain = RunnableSequence(prompt1, model, parser, prompt2, model, parser)
# chain = prompt1 | model | parser | prompt2 | model | parser

# RunnableBranch
report_gen_chain = RunnableSequence(prompt1, model, parser)
branch_chain = RunnableBranch(
    (lambda x: len(x.split()) > 500, RunnableSequence(prompt2, model, parser)),
    RunnablePassthrough()
)
chain = RunnableSequence(report_gen_chain, branch_chain)

# RunnableParallel
parallel_chain = RunnableParallel({
    'tweet': RunnableSequence(prompt1, model, parser),
    'linkedin': RunnableSequence(prompt2, model, parser)
})

# RunnableLambda & RunnablePassthrough
parallel_chain = RunnableParallel({
    'joke': RunnablePassthrough(),
    'word_count': RunnableLambda(lambda x: len(x.split()))
})
chain = RunnableSequence(report_gen_chain, parallel_chain)

result = chain.invoke({'topic':'AI'})
print(result)
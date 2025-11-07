from langchain.text_splitter import RecursiveCharacterTextSplitter

text = """
India is a diverse and vast nation, rich in history, culture, and natural beauty, located in South Asia. It is the world's largest democracy, with a population that is united despite its incredible diversity in languages, religions, and customs. 

Geographically, the country features a wide range of landscapes, from the Himalayan mountains in the north to the tropical forests in the northeast, and is surrounded by oceans on three sides.
"""

splitter = RecursiveCharacterTextSplitter(
    chunk_size=100,
    chunk_overlap=0,
)

result = splitter.split_text(text)

print(result)
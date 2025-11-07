from youtube_transcript_api import YouTubeTranscriptApi
transcript_list = YouTubeTranscriptApi().fetch("Gfr50f6ZBvo")
print(transcript_list)

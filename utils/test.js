// for testing purpose only

async function assistantApi(prompt, threadId) {
  const assistant = {
    id: ASSISTANT_ID,
  };

  let assistantOutput;

  let thread = {};

  if (!threadId) {
    thread = await openai.beta.threads.create();
  } else {
    thread.id = threadId;
  }

  const message = await openai.beta.threads.messages.create(thread.id, {
    role: "user",
    content: prompt,
  });

  const run = await openai.beta.threads.runs.create(thread.id, {
    assistant_id: assistant.id,
  });

  let retriveRun = await openai.beta.threads.runs.retrieve(thread.id, run.id);

  while (retriveRun.status == "in_progress") {
    retriveRun = await openai.beta.threads.runs.retrieve(thread.id, run.id);
  }

  const messages = await openai.beta.threads.messages.list(thread.id);

  messages.data.forEach((item) => {
    if (item.role == "assistant") {
      assistantOutput = item.content[0].text.value;
      // console.log(item.content[0].text.value);
    }
  });

  return { assistantOutput, thread };
}

app.post("/chat", async (req, res) => {
  try {
    const { prompt, threadId } = req.body;

    // Validation
    if (!prompt) {
      res.status(400).json({ message: "Please enter the prompt" });
      return;
    }

    /*
  
      // for streaming using chat completion
      const stream = await chatCompletion(prompt);
  
      for await (const part of stream) {
        // here express will stream the response
        res.write(part.choices[0]?.delta.content || "");
      }
      // here express sends the closing/done/end signal for the stream consumer
      res.end();
  
      */

    const { assistantOutput, thread } = await assistantApi(prompt, threadId);

    res.status(200).json({ assistantOutput, thread });

    return;
  } catch (error) {
    console.log(error);
    return res.status(400).json({ message: error.message });
  }
});

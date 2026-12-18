export async function askTutor({ question, topic }) {
  return {
    answer: `Kubo preview mode (${topic}): "${question}" — backend tutor not connected yet.`,
  };
}

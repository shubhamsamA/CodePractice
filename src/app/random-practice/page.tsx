import { sampleQuestions } from '@/data/questions';
import { webChallenges, type RandomPracticeChallenge } from '@/data/randomPracticeChallenges';
import type { Question } from '@/lib/types';
import { RandomPracticeClient } from './RandomPracticeClient';

function toReactChallenge(question: Question): RandomPracticeChallenge {
  return {
    id: question.id,
    title: question.title,
    mode: 'react',
    description: question.description,
    guidance: question.hints,
    starterCode: {
      react: question.starterCode.react ?? '',
      html: '',
      css: question.starterCode.css ?? '',
      javascript: '',
    },
  };
}

export default function RandomPracticePage() {
  const reactChallenges = sampleQuestions
    .filter((question) => question.category === 'React' && question.starterCode.react)
    .map(toReactChallenge);

  return (
    <RandomPracticeClient
      reactChallenges={reactChallenges}
      webChallenges={webChallenges}
    />
  );
}

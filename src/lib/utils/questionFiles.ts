import type { EditorState, Question, QuestionCodeFile, UserProgress } from '@/lib/types';

export const QUESTION_ENTRY_FILE_ID = 'src/index';

const fileExtensions: Record<EditorState['language'], string> = {
  javascript: '.js',
  typescript: '.ts',
  python: '.py',
  cpp: '.cpp',
  java: '.java',
  go: '.go',
  rust: '.rs',
  react: '.jsx',
  html: '.html',
  css: '.css',
};

function getClassName(fileId: string) {
  return fileId.split('/').at(-1)?.replace(/[^a-zA-Z0-9_$]/g, '') || 'Component';
}

function getComment(language: EditorState['language'], text: string) {
  return language === 'python' ? `# ${text}` : `// ${text}`;
}

export function getQuestionFileName(file: QuestionCodeFile, language: EditorState['language']) {
  return `${file.id}${fileExtensions[language]}`;
}

export function getQuestionFileStarterCode(
  question: Question,
  file: QuestionCodeFile,
  language: EditorState['language']
) {
  if (file.id === QUESTION_ENTRY_FILE_ID) {
    return question.starterCode[language] ?? '';
  }

  const name = getClassName(file.id);
  const purpose = file.purpose.replace(/\s+/g, ' ').trim();

  switch (language) {
    case 'javascript':
    case 'typescript':
    case 'react':
      return `${getComment(language, `Purpose: ${purpose}`)}\nclass ${name} {\n  // Implement this component's responsibilities.\n}\n`;
    case 'python':
      return `"""Purpose: ${purpose}."""\n\nclass ${name}:\n    """Implement this component's responsibilities."""\n    pass\n`;
    case 'cpp':
      return `// Purpose: ${purpose}\nclass ${name} {\npublic:\n  // Implement this component's responsibilities.\n};\n`;
    case 'java':
      return `// Purpose: ${purpose}\nclass ${name} {\n  // Implement this component's responsibilities.\n}\n`;
    case 'go':
      return `// Purpose: ${purpose}\ntype ${name} struct {\n  // Implement this component's responsibilities.\n}\n`;
    case 'rust':
      return `// Purpose: ${purpose}\npub struct ${name} {\n  // Implement this component's responsibilities.\n}\n`;
    case 'html':
    case 'css':
      return getComment(language, `Purpose: ${purpose}`);
  }
}

export function getQuestionFileCode(
  question: Question,
  file: QuestionCodeFile,
  language: EditorState['language'],
  progress?: UserProgress
) {
  const savedFileCode = progress?.fileCode?.[language]?.[file.id];
  if (typeof savedFileCode === 'string') return savedFileCode;
  if (file.id === QUESTION_ENTRY_FILE_ID) {
    const savedEntryCode = progress?.code?.[language];
    if (typeof savedEntryCode === 'string') return savedEntryCode;
  }
  return getQuestionFileStarterCode(question, file, language);
}

export interface QuestionSourceFile {
  id: string;
  path: string;
  code: string;
}

export function getQuestionSourceFiles(
  question: Question,
  language: EditorState['language'],
  progress?: UserProgress,
  activeFileId?: string,
  activeCode?: string
): QuestionSourceFile[] {
  const files = question.codeFiles?.length
    ? question.codeFiles
    : [{ id: QUESTION_ENTRY_FILE_ID, purpose: 'Scenario test entry point.' }];

  return files.map((file) => ({
    id: file.id,
    path: getQuestionFileName(file, language),
    code: file.id === activeFileId && activeCode !== undefined
      ? activeCode
      : getQuestionFileCode(question, file, language, progress),
  }));
}

export function bundleQuestionSourceFiles(files: QuestionSourceFile[]) {
  return [...files]
    .sort((left, right) => Number(left.id === QUESTION_ENTRY_FILE_ID) - Number(right.id === QUESTION_ENTRY_FILE_ID))
    .map(({ code }) => code)
    .join('\n\n');
}

export function formatQuestionSourceFiles(files: QuestionSourceFile[]) {
  return files.map(({ path, code }) => `===== ${path} =====\n${code}`).join('\n\n');
}

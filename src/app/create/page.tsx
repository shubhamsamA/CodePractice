'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { MainLayout } from '@/components/layout/MainLayout';
import { usePracticeStore } from '@/lib/store';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Select } from '@/components/ui/Select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/Tabs';
import { CodeEditor } from '@/components/editor/CodeEditor';
import { cn } from '@/lib/utils/cn';
import { Plus, Minus, Save, TestTube, ArrowLeft, Copy } from 'lucide-react';
import type { Question, TestCase } from '@/lib/types';

const LANGUAGES = ['javascript', 'react', 'html', 'css'] as const;
const CATEGORIES = ['JavaScript', 'React', 'LLD', 'Algorithms', 'Data Structures', 'CSS', 'TypeScript', 'Other'];
const DIFFICULTIES = ['easy', 'medium', 'hard'] as const;

export default function CreatePage() {
  const router = useRouter();
  const { addQuestion } = usePracticeStore();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('easy');
  const [category, setCategory] = useState('JavaScript');
  const [tags, setTags] = useState<string[]>([]);
  const [newTag, setNewTag] = useState('');
  const [hints, setHints] = useState<string[]>(['']);
  const [testCases, setTestCases] = useState<TestCase[]>([{ id: '1', input: '', expectedOutput: '', description: '' }]);
  const [starterCode, setStarterCode] = useState<Record<string, string>>({
    javascript: '',
    react: '',
    html: '',
    css: '',
  });
  const [solution, setSolution] = useState<Record<string, string>>({
    javascript: '',
    react: '',
    html: '',
    css: '',
  });
  const [activeTab, setActiveTab] = useState<'details' | 'code' | 'tests' | 'solution'>('details');
  const handleTabChange = (value: string) => {
    setActiveTab(value as 'details' | 'code' | 'tests' | 'solution');
  };
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const addTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim())) {
      setTags([...tags, newTag.trim()]);
      setNewTag('');
    }
  };

  const removeTag = (tag: string) => {
    setTags(tags.filter(t => t !== tag));
  };

  const addHint = () => setHints([...hints, '']);
  const removeHint = (index: number) => setHints(hints.filter((_, i) => i !== index));
  const updateHint = (index: number, value: string) => {
    const newHints = [...hints];
    newHints[index] = value;
    setHints(newHints);
  };

  const addTestCase = () => {
    setTestCases([...testCases, { id: Date.now().toString(), input: '', expectedOutput: '', description: '' }]);
  };

  const removeTestCase = (id: string) => {
    if (testCases.length > 1) {
      setTestCases(testCases.filter(tc => tc.id !== id));
    }
  };

  const updateTestCase = (id: string, field: keyof TestCase, value: string) => {
    setTestCases(testCases.map(tc => tc.id === id ? { ...tc, [field]: value } : tc));
  };

  const updateStarterCode = (lang: string, code: string) => {
    setStarterCode(prev => ({ ...prev, [lang]: code }));
  };

  const updateSolution = (lang: string, code: string) => {
    setSolution(prev => ({ ...prev, [lang]: code }));
  };

  const copyStarterToSolution = (lang: string) => {
    setSolution(prev => ({ ...prev, [lang]: starterCode[lang] }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError('Title is required');
      return;
    }
    if (!description.trim()) {
      setError('Description is required');
      return;
    }

    setSaving(true);

    try {
      const newQuestion: Question = {
        id: `custom-${Date.now()}`,
        title: title.trim(),
        description: description.trim(),
        difficulty,
        category,
        tags: tags.filter(t => t.trim()),
        starterCode,
        solution,
        testCases: testCases.map((tc, i) => ({
          ...tc,
          id: tc.id || `${Date.now()}-${i}`,
        })),
        hints: hints.filter(h => h.trim()),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        isCustom: true,
      };

      addQuestion(newQuestion);
      router.push('/questions');
    } catch (err) {
      setError('Failed to create question. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <MainLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Create Question</h1>
            <p className="text-muted-foreground mt-1">Build custom practice questions for yourself or others</p>
          </div>
          <Button variant="outline" onClick={() => router.back()} className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
        </div>

        {error && (
          <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg text-destructive text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Tabs */}
          <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="details">Details</TabsTrigger>
              <TabsTrigger value="code">Starter Code</TabsTrigger>
              <TabsTrigger value="solution">Solution</TabsTrigger>
              <TabsTrigger value="tests">Tests</TabsTrigger>
            </TabsList>

            {/* Details Tab */}
            <TabsContent value="details" className="space-y-6 p-4">
              <Card>
                <CardHeader>
                  <CardTitle>Basic Information</CardTitle>
                  <CardDescription>Required fields for your question</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Input
                    label="Title"
                    placeholder="e.g., Reverse a String"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />

                  <Textarea
                    label="Description"
                    placeholder="Describe the problem, constraints, and examples..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={4}
                    required
                  />

                  <div className="grid gap-4 sm:grid-cols-2">
                    <Select
                      label="Category"
                      options={CATEGORIES.map(c => ({ value: c, label: c }))}
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                    />
                    <Select
                      label="Difficulty"
                      options={DIFFICULTIES.map(d => ({ value: d, label: d.charAt(0).toUpperCase() + d.slice(1) }))}
                      value={difficulty}
                      onChange={(e) => setDifficulty(e.target.value as 'easy' | 'medium' | 'hard')}
                    />
                  </div>

                  {/* Tags */}
                  <div>
                    <label className="block text-sm font-medium mb-2">Tags</label>
                    <div className="flex flex-wrap gap-2 mb-2">
                      {tags.map(tag => (
                        <Badge key={tag} variant="secondary" className="gap-1">
                          {tag}
                          <button type="button" onClick={() => removeTag(tag)} className="p-0 hover:bg-muted/50 rounded">
                            <Minus className="h-3 w-3" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <Input
                        placeholder="Add tag (e.g., arrays, hooks)..."
                        value={newTag}
                        onChange={(e) => setNewTag(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                        className="flex-1"
                      />
                      <Button type="button" variant="outline" onClick={addTag} className="gap-1">
                        <Plus className="h-4 w-4" />
                        Add
                      </Button>
                    </div>
                  </div>

                  {/* Hints */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-sm font-medium">Hints</label>
                      <Button type="button" variant="outline" size="sm" onClick={addHint} className="gap-1">
                        <Plus className="h-4 w-4" />
                        Add Hint
                      </Button>
                    </div>
                    <div className="space-y-2">
                      {hints.map((hint, index) => (
                        <div key={index} className="flex gap-2">
                          <Textarea
                            placeholder={`Hint ${index + 1}`}
                            value={hint}
                            onChange={(e) => updateHint(index, e.target.value)}
                            rows={2}
                            className="flex-1"
                          />
                          {hints.length > 1 && (
                            <Button type="button" variant="ghost" size="icon" onClick={() => removeHint(index)}>
                              <Minus className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Starter Code Tab */}
            <TabsContent value="code" className="space-y-4 p-4">
              {LANGUAGES.map(lang => (
                <Card key={lang}>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="capitalize">{lang}</CardTitle>
                      <Button type="button" variant="outline" size="sm" onClick={() => copyStarterToSolution(lang)} className="gap-1">
                        <Copy className="h-4 w-4" />
                        Copy to Solution
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <CodeEditor
                      language={lang}
                      theme="vs-dark"
                      height="300px"
                      defaultValue={starterCode[lang]}
                      onCodeChange={(code) => updateStarterCode(lang, code)}
                    />
                  </CardContent>
                </Card>
              ))}
            </TabsContent>

            {/* Solution Tab */}
            <TabsContent value="solution" className="space-y-4 p-4">
              {LANGUAGES.map(lang => (
                <Card key={lang}>
                  <CardHeader>
                    <CardTitle className="capitalize">{lang} Solution</CardTitle>
                    <CardDescription>Reference solution for this language</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <CodeEditor
                      language={lang}
                      theme="vs-dark"
                      height="300px"
                      defaultValue={solution[lang]}
                      onCodeChange={(code) => updateSolution(lang, code)}
                    />
                  </CardContent>
                </Card>
              ))}
            </TabsContent>

            {/* Tests Tab */}
            <TabsContent value="tests" className="space-y-4 p-4">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Test Cases</CardTitle>
                    <Button type="button" variant="outline" size="sm" onClick={addTestCase} className="gap-1">
                      <Plus className="h-4 w-4" />
                      Add Test
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {testCases.map((tc, index) => (
                      <div key={tc.id} className="border border-border rounded-lg p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="font-medium">Test Case {index + 1}</span>
                          {testCases.length > 1 && (
                            <Button type="button" variant="ghost" size="icon" onClick={() => removeTestCase(tc.id)}>
                              <Minus className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                          <Input
                            label="Input (JSON)"
                            placeholder='e.g., "hello" or [1,2,3]'
                            value={tc.input}
                            onChange={(e) => updateTestCase(tc.id, 'input', e.target.value)}
                          />
                          <Input
                            label="Expected Output"
                            placeholder='e.g., "olleh" or 6'
                            value={tc.expectedOutput}
                            onChange={(e) => updateTestCase(tc.id, 'expectedOutput', e.target.value)}
                          />
                        </div>
                        <Input
                          label="Description (optional)"
                          placeholder="e.g., Basic string reversal"
                          value={tc.description}
                          onChange={(e) => updateTestCase(tc.id, 'description', e.target.value)}
                        />
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          {/* Submit Buttons */}
          <div className="flex justify-end gap-4 pt-4 border-t border-border">
            <Button type="button" variant="outline" onClick={() => router.back()}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving} className="gap-2">
              <Save className="h-4 w-4" />
              {saving ? 'Creating...' : 'Create Question'}
            </Button>
          </div>
        </form>
      </div>
    </MainLayout>
  );
}
'use client';

import { useState, useEffect } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { usePracticeStore } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Switch } from '@/components/ui/Switch';
import { Label } from '@/components/ui/Label';
import { Separator } from '@/components/ui/Separator';
import { cn } from '@/lib/utils/cn';
import { User, Palette, Keyboard, Save, Database, Trash2, Download, Upload } from 'lucide-react';
import { Select } from '@/components/ui/Select';

export default function SettingsPage() {
  const { editorState, setEditorState, user, setUser, progress, questions, setQuestions } = usePracticeStore();
  const [activeTab, setActiveTab] = useState<'editor' | 'appearance' | 'data' | 'account'>('editor');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const tabs = [
    { id: 'editor', label: 'Editor', icon: Keyboard },
    { id: 'appearance', label: 'Appearance', icon: Palette },
    { id: 'data', label: 'Data & Storage', icon: Database },
    { id: 'account', label: 'Account', icon: User },
  ];

  const handleSave = () => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }, 500);
  };

  const exportData = () => {
    const data = {
      progress,
      questions: questions.filter(q => q.isCustom),
      editorState,
      user,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `codepractice-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importData = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        if (data.progress) usePracticeStore.getState().setUser({ ...user!, progress: data.progress });
        if (data.editorState) setEditorState(data.editorState);
        if (data.questions) data.questions.forEach((q: any) => usePracticeStore.getState().addQuestion(q));
        alert('Data imported successfully!');
      } catch {
        alert('Invalid file format');
      }
    };
    reader.readAsText(file);
  };

  const clearAllData = async () => {
    if (confirm('This will delete all your progress, custom questions, and settings. Are you sure?')) {
      if (confirm('This action cannot be undone. Really delete everything?')) {
        if (user && user.id !== 'local-user' && process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) {
          try {
            const response = await fetch('/api/account', { method: 'DELETE' });
            if (!response.ok) {
              alert(`Cloud data could not be deleted (HTTP ${response.status}).`);
              return;
            }
          } catch {
            alert('Cloud data could not be deleted. Check your connection and try again.');
            return;
          }
        }
        localStorage.clear();
        window.location.reload();
      }
    }
  };

  return (
    <MainLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold">Settings</h1>
          <p className="text-muted-foreground mt-1">Customize your CodePractice experience</p>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 mb-6 border-b border-border">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <Button
                key={tab.id}
                variant={activeTab === tab.id ? 'primary' : 'ghost'}
                className="gap-2"
                onClick={() => setActiveTab(tab.id as any)}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </Button>
            );
          })}
        </div>

        {/* Editor Settings */}
        {activeTab === 'editor' && (
          <Card>
            <CardHeader>
              <CardTitle>Editor Preferences</CardTitle>
              <CardDescription>Configure your coding environment</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="fontSize">Font Size</Label>
                  <Input
                    id="fontSize"
                    type="number"
                    value={editorState.fontSize}
                    onChange={(e) => setEditorState({ fontSize: parseInt(e.target.value) || 14 })}
                    min={10}
                    max={24}
                    className="w-24"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="tabSize">Tab Size</Label>
                  <Input
                    id="tabSize"
                    type="number"
                    value={editorState.tabSize}
                    onChange={(e) => setEditorState({ tabSize: parseInt(e.target.value) || 2 })}
                    min={1}
                    max={8}
                    className="w-24"
                  />
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Word Wrap</Label>
                    <p className="text-sm text-muted-foreground">Wrap long lines in the editor</p>
                  </div>
                  <Select
                    value={editorState.wordWrap}
                    onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setEditorState({ wordWrap: e.target.value as any })}
                    options={[
                      { value: 'on', label: 'On' },
                      { value: 'off', label: 'Off' },
                      { value: 'bounded', label: 'Bounded' },
                    ]}
                    className="w-40"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label>Minimap</Label>
                    <p className="text-sm text-muted-foreground">Show code minimap on the right</p>
                  </div>
                  <Switch
                    checked={editorState.minimap}
                    onCheckedChange={(checked) => setEditorState({ minimap: checked })}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label>Theme</Label>
                    <p className="text-sm text-muted-foreground">Editor color theme</p>
                  </div>
                  <Select
                    value={editorState.theme}
                    onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setEditorState({ theme: e.target.value as any })}
                    options={[
                      { value: 'vs-dark', label: 'Dark (VS Code)' },
                      { value: 'vs-light', label: 'Light (VS Code)' },
                      { value: 'hc-black', label: 'High Contrast' },
                    ]}
                    className="w-48"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-4 border-t border-border">
                <Button onClick={handleSave} disabled={saving} className="gap-2">
                  <Save className="h-4 w-4" />
                  {saving ? 'Saving...' : saved ? 'Saved!' : 'Save Settings'}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Appearance Settings */}
        {activeTab === 'appearance' && (
          <Card>
            <CardHeader>
              <CardTitle>Appearance</CardTitle>
              <CardDescription>Customize how CodePractice looks</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Dark Mode</Label>
                    <p className="text-sm text-muted-foreground">Use dark theme across the app</p>
                  </div>
                  <Switch
                    checked={document.documentElement.classList.contains('dark')}
                    onCheckedChange={(checked) => {
                      document.documentElement.classList.toggle('dark', checked);
                      localStorage.setItem('theme', checked ? 'dark' : 'light');
                    }}
                  />
                </div>
              </div>

              <Separator />

              <div>
                <Label>Preview Theme</Label>
                <p className="text-sm text-muted-foreground mb-4">Choose the default theme for code previews</p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {['light', 'dark', 'github', 'monokai'].map((theme) => (
                    <button
                      key={theme}
                      className={cn(
                        'p-4 rounded-lg border-2 transition-all text-center',
                        theme === 'dark' ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'
                      )}
                    >
                      <div className={cn(
                        'h-16 rounded mb-2',
                        theme === 'light' && 'bg-white border border-gray-200',
                        theme === 'dark' && 'bg-gray-900',
                        theme === 'github' && 'bg-white border border-gray-200',
                        theme === 'monokai' && 'bg-[#272822]'
                      )} />
                      <span className="text-sm font-medium capitalize">{theme}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end pt-4 border-t border-border">
                <Button onClick={handleSave} disabled={saving} className="gap-2">
                  <Save className="h-4 w-4" />
                  {saving ? 'Saving...' : saved ? 'Saved!' : 'Save Settings'}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Data & Storage */}
        {activeTab === 'data' && (
          <Card>
            <CardHeader>
              <CardTitle>Data & Storage</CardTitle>
              <CardDescription>Manage your local data, backups, and storage</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="p-4 border border-border rounded-lg">
                  <div className="flex items-center gap-3 mb-2">
                    <Database className="h-5 w-5 text-primary" />
                    <h4 className="font-medium">Storage Usage</h4>
                  </div>
                  <div className="text-sm text-muted-foreground space-y-1">
                    <div>Questions: {questions.length} ({questions.filter(q => q.isCustom).length} custom)</div>
                    <div>Progress entries: {Object.keys(progress).length}</div>
                    <div>Completed: {Object.values(progress).filter(p => p.status === 'completed').length}</div>
                  </div>
                </div>
                <div className="p-4 border border-border rounded-lg">
                  <div className="flex items-center gap-3 mb-2">
                    <Database className="h-5 w-5 text-primary" />
                    <h4 className="font-medium">Account Storage</h4>
                  </div>
                  <div className="text-sm text-muted-foreground space-y-1">
                    <div>Local copy: ~{Math.round(JSON.stringify({ progress, questions: questions.filter(q => q.isCustom) }).length / 1024)} KB</div>
                    <div>{user && user.id !== 'local-user' ? 'Synced to your Neon account' : 'Sign in to sync data across devices'}</div>
                  </div>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h4 className="font-medium">Backup & Restore</h4>
                <div className="flex flex-wrap gap-3">
                  <Button variant="outline" onClick={exportData} className="gap-2">
                    <Download className="h-4 w-4" />
                    Export Data
                  </Button>
                  <Button variant="outline" className="gap-2">
                    <Upload className="h-4 w-4" />
                    Import Data
                  </Button>
                </div>
                <p className="text-sm text-muted-foreground">
                  Export creates a JSON file with your progress, custom questions, and settings. 
                  Import restores from a previously exported file.
                </p>
              </div>

              <Separator />

              <div className="space-y-4">
                <h4 className="font-medium text-destructive">Danger Zone</h4>
                <div className="flex items-center justify-between p-4 border border-destructive/20 bg-destructive/5 rounded-lg">
                  <div>
                    <p className="font-medium text-destructive">Clear All Data</p>
                    <p className="text-sm text-muted-foreground">Permanently delete all progress, custom questions, and settings</p>
                  </div>
                  <Button variant="destructive" onClick={clearAllData} className="gap-2">
                    <Trash2 className="h-4 w-4" />
                    Delete Everything
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Account Settings */}
        {activeTab === 'account' && (
          <Card>
            <CardHeader>
              <CardTitle>Account</CardTitle>
              <CardDescription>Manage your Clerk account and cloud-synced data</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center gap-4 p-4 border border-border rounded-lg">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                  <User className="h-8 w-8 text-primary" />
                </div>
                <div>
                  <h4 className="font-medium">{user?.name || 'Guest User'}</h4>
                  <p className="text-sm text-muted-foreground">{user?.email || 'Not signed in'}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {user && user.id !== 'local-user' ? 'Signed in with Clerk' : 'Guest session'}
                  </p>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h4 className="font-medium">Account management</h4>
                <p className="text-sm text-muted-foreground">
                  Sign-in, sign-up, profile details, and sign-out are managed securely by Clerk.
                  Your custom questions and practice progress sync to Neon while you are signed in.
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </MainLayout>
  );
}
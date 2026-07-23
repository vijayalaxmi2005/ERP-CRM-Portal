import { useState } from 'react';
import { Building2, Save, Palette, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { db } from '@/lib/db';
import { useTheme } from '@/lib/theme';
import type { Settings as SettingsType } from '@/lib/types';
import { PageHeader } from '@/components/shared/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';

export function SettingsPage() {
  const { theme, toggle } = useTheme();
  const [settings, setSettings] = useState<SettingsType>(db.settings.get());
  const [resetOpen, setResetOpen] = useState(false);

  const set = (k: keyof SettingsType, v: string | number) => setSettings((s) => ({ ...s, [k]: v }));

  const save = () => {
    db.settings.update(settings);
    toast.success('Settings saved');
  };

  const reset = () => {
    localStorage.clear();
    window.location.reload();
  };

  return (
    <div>
      <PageHeader title="Settings" description="Manage your company profile and preferences">
        <Button onClick={save}><Save className="w-4 h-4 mr-2" />Save Changes</Button>
      </PageHeader>

      <Tabs defaultValue="company">
        <TabsList className="mb-4">
          <TabsTrigger value="company"><Building2 className="w-4 h-4 mr-2" />Company</TabsTrigger>
          <TabsTrigger value="theme"><Palette className="w-4 h-4 mr-2" />Theme</TabsTrigger>
        </TabsList>

        <TabsContent value="company">
          <Card className="max-w-2xl">
            <CardHeader><CardTitle className="text-base">Company Profile</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <Field label="Company Name"><Input value={settings.companyName} onChange={(e) => set('companyName', e.target.value)} /></Field>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Email"><Input value={settings.companyEmail} onChange={(e) => set('companyEmail', e.target.value)} /></Field>
                <Field label="Phone"><Input value={settings.companyPhone} onChange={(e) => set('companyPhone', e.target.value)} /></Field>
              </div>
              <Field label="Address"><Input value={settings.companyAddress} onChange={(e) => set('companyAddress', e.target.value)} /></Field>
              <div className="grid grid-cols-3 gap-4">
                <Field label="GST Number"><Input value={settings.gstNumber} onChange={(e) => set('gstNumber', e.target.value)} /></Field>
                <Field label="Currency Symbol"><Input value={settings.currency} onChange={(e) => set('currency', e.target.value)} /></Field>
                <Field label="Default Tax (%)"><Input type="number" value={settings.taxRate} onChange={(e) => set('taxRate', +e.target.value)} /></Field>
              </div>
              <Button onClick={save}><Save className="w-4 h-4 mr-2" />Save Changes</Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="theme">
          <Card className="max-w-2xl">
            <CardHeader><CardTitle className="text-base">Appearance</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-lg border">
                <div>
                  <p className="font-medium">Dark Mode</p>
                  <p className="text-sm text-muted-foreground">Toggle between light and dark themes</p>
                </div>
                <Button variant={theme === 'dark' ? 'default' : 'outline'} onClick={toggle}>
                  {theme === 'dark' ? 'Dark' : 'Light'}
                </Button>
              </div>
              <div className="flex items-center justify-between p-4 rounded-lg border border-red-200 dark:border-red-900">
                <div>
                  <p className="font-medium text-red-600 dark:text-red-400">Reset All Data</p>
                  <p className="text-sm text-muted-foreground">Restore demo data and clear all changes</p>
                </div>
                <Button variant="destructive" onClick={() => setResetOpen(true)}><RotateCcw className="w-4 h-4 mr-2" />Reset</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <ConfirmDialog
        open={resetOpen}
        onOpenChange={setResetOpen}
        title="Reset all data?"
        description="This will erase all your changes and restore the demo data. This cannot be undone."
        onConfirm={reset}
        destructive
      />
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {children}
    </div>
  );
}

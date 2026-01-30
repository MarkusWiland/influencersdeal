import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent,  } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Badge, Building2, CheckCircle2, Clock, FileText, Inbox, Lock, Plus, Search, Sparkles, Zap } from "lucide-react";

export const DealForm = ({ deal, onSave, onClose } ) => {
  const [formData, setFormData] = useState({
    brand: deal?.brand || '',
    platforms: deal?.platforms || ['instagram'],
    amount: deal?.amount || '',
    currency: deal?.currency || 'SEK',
    status: deal?.status || 'inbox',
    type: deal?.type || 'sponsored_post',
    deadline: deal?.deadline || '',
    notes: deal?.notes || '',
    deliverables: deal?.deliverables || []
  });

  const [newDeliverable, setNewDeliverable] = useState({
    description: '',
    platform: 'instagram',
    deadline: ''
  });

  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const togglePlatform = (platform) => {
    setFormData(prev => ({
      ...prev,
      platforms: prev.platforms.includes(platform)
        ? prev.platforms.filter(p => p !== platform)
        : [...prev.platforms, platform]
    }));
  };

  const addDeliverable = () => {
    if (!newDeliverable.description || !newDeliverable.deadline) return;
    setFormData(prev => ({
      ...prev,
      deliverables: [...prev.deliverables, { id: generateId(), ...newDeliverable, status: 'pending' }]
    }));
    setNewDeliverable({ description: '', platform: 'instagram', deadline: '' });
  };

  const removeDeliverable = (id) => {
    setFormData(prev => ({
      ...prev,
      deliverables: prev.deliverables.filter(d => d.id !== id)
    }));
  };

  const handleSubmit = () => {
    if (!formData.brand || !formData.amount) return;
    
    const dealData = {
      ...formData,
      id: deal?.id || generateId(),
      amount: Number(formData.amount),
      source: deal?.source || 'manual',
      createdAt: deal?.createdAt || new Date().toISOString().split('T')[0],
      timeline: deal?.timeline || [{ date: new Date().toISOString().split('T')[0], event: 'Deal skapad manuellt' }]
    };
    
    onSave(dealData);
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4">
        <div>
          <Label>Brand / Företag *</Label>
          <Input 
            value={formData.brand}
            onChange={(e) => updateField('brand', e.target.value)}
            placeholder="t.ex. Nike Sweden"
          />
        </div>
        
        <div>
          <Label>Plattformar</Label>
          <div className="flex flex-wrap gap-2 mt-2">
            {PLATFORMS.map(p => (
              <Button
                key={p.value}
                type="button"
                variant={formData.platforms.includes(p.value) ? 'default' : 'outline'}
                size="sm"
                onClick={() => togglePlatform(p.value)}
              >
                <p.icon className="h-4 w-4" />
                {p.label}
              </Button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <Label>Ersättning *</Label>
            <Input 
              type="number"
              value={formData.amount}
              onChange={(e) => updateField('amount', e.target.value)}
              placeholder="0"
            />
          </div>
          <div>
            <Label>Valuta</Label>
            <Select value={formData.currency} onValueChange={(v) => updateField('currency', v)}>
              {CURRENCIES.map(c => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </Select>
          </div>
          <div>
            <Label>Deadline</Label>
            <Input 
              type="date"
              value={formData.deadline}
              onChange={(e) => updateField('deadline', e.target.value)}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label>Status</Label>
            <Select value={formData.status} onValueChange={(v) => updateField('status', v)}>
              {Object.entries(STATUS_CONFIG).map(([key, val]) => (
                <option key={key} value={key}>{val.label}</option>
              ))}
            </Select>
          </div>
          <div>
            <Label>Typ</Label>
            <Select value={formData.type} onValueChange={(v) => updateField('type', v)}>
              {DEAL_TYPES.map(t => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </Select>
          </div>
        </div>

        <div>
          <Label>Anteckningar</Label>
          <Textarea 
            value={formData.notes}
            onChange={(e) => updateField('notes', e.target.value)}
            placeholder="Kontaktperson, särskilda önskemål, etc."
          />
        </div>
      </div>

      <Separator />

      <div>
        <Label className="mb-3 block">Deliverables (valfritt)</Label>
        
        {formData.deliverables.length > 0 && (
          <div className="space-y-2 mb-4">
            {formData.deliverables.map(del => (
              <div key={del.id} className="flex items-center gap-2 p-2 rounded-md bg-muted">
                <PlatformIcon platform={del.platform} size={16} />
                <span className="flex-1 text-sm">{del.description}</span>
                <span className="text-xs text-muted-foreground">{formatDate(del.deadline)}</span>
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => removeDeliverable(del.id)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        )}

        <div className="grid grid-cols-[1fr,auto,auto,auto] gap-2">
          <Input 
            value={newDeliverable.description}
            onChange={(e) => setNewDeliverable(prev => ({ ...prev, description: e.target.value }))}
            placeholder="Beskrivning"
          />
          <Select 
            value={newDeliverable.platform}
            onValueChange={(v) => setNewDeliverable(prev => ({ ...prev, platform: v }))}
            className="w-32"
          >
            {PLATFORMS.map(p => (
              <option key={p.value} value={p.value}>{p.label}</option>
            ))}
          </Select>
          <Input 
            type="date"
            value={newDeliverable.deadline}
            onChange={(e) => setNewDeliverable(prev => ({ ...prev, deadline: e.target.value }))}
            className="w-36"
          />
          <Button variant="secondary" size="icon" onClick={addDeliverable}>
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <DialogFooter>
        <Button variant="outline" onClick={onClose}>Avbryt</Button>
        <Button onClick={handleSubmit} disabled={!formData.brand || !formData.amount}>
          {deal ? 'Spara ändringar' : 'Skapa deal'}
        </Button>
      </DialogFooter>
    </div>
  );
};

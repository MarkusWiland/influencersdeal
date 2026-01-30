import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent,  } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Badge, Building2, CheckCircle2, Clock, FileText, Inbox, Lock, Plus, Search, Sparkles, Zap } from "lucide-react";
const AIUploadModal = ({ open, onOpenChange, onDealCreated, subscription, onUpgradeClick }) => {
  const [file, setFile] = useState(null);
  const [parsing, setParsing] = useState(false);
  const [parsedData, setParsedData] = useState(null);
  const [error, setError] = useState(null);
  
  const planLimits = STRIPE_PRICING[subscription.plan];
  const canUseAI = planLimits.aiUploadsPerMonth > 0;
  const uploadsRemaining = planLimits.aiUploadsPerMonth === Infinity 
    ? Infinity 
    : planLimits.aiUploadsPerMonth - subscription.aiUploadsUsed;
  const hasUploadsLeft = uploadsRemaining > 0;
  
  const handleFileDrop = async (droppedFile) => {
    if (!canUseAI || !hasUploadsLeft) return;
    
    setFile(droppedFile);
    setError(null);
    setParsing(true);
    
    try {
      const data = await parseDocumentWithAI(droppedFile);
      setParsedData(data);
    } catch (err) {
      setError('Kunde inte analysera dokumentet. Försök igen eller lägg till dealen manuellt.');
    } finally {
      setParsing(false);
    }
  };
  
  const handleConfirm = () => {
    if (!parsedData) return;
    
    const deal = {
      id: generateId(),
      brand: parsedData.brand || 'Okänt varumärke',
      platforms: parsedData.platforms || ['instagram'],
      amount: parsedData.amount || 0,
      currency: parsedData.currency || 'SEK',
      status: parsedData.suggestedStatus || 'inbox',
      type: parsedData.type || 'sponsored_post',
      source: 'ai_upload',
      notes: parsedData.notes || '',
      createdAt: new Date().toISOString().split('T')[0],
      deliverables: (parsedData.deliverables || []).map(d => ({
        id: generateId(),
        description: d.description,
        platform: d.platform || 'instagram',
        deadline: d.deadline,
        status: 'pending'
      })),
      timeline: [{ date: new Date().toISOString().split('T')[0], event: 'Deal skapad via AI-uppladdning' }]
    };
    
    onDealCreated(deal);
    onOpenChange(false);
    setFile(null);
    setParsedData(null);
  };
  
  const resetModal = () => {
    setFile(null);
    setParsedData(null);
    setError(null);
  };
  
  return (
    <Dialog open={open} onOpenChange={(v) => { onOpenChange(v); if (!v) resetModal(); }}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-amber-500" />
            AI Deal-uppladdning
          </DialogTitle>
          <DialogDescription>
            Ladda upp ett kontrakt, offert eller mail så extraherar AI:n all information automatiskt
          </DialogDescription>
        </DialogHeader>
        
        {!canUseAI ? (
          <div className="py-8 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-amber-500/10 mb-4">
              <Lock className="h-8 w-8 text-amber-500" />
            </div>
            <h3 className="text-lg font-semibold mb-2">AI-uppladdning kräver Basic eller Pro</h3>
            <p className="text-muted-foreground mb-4">
              Uppgradera för att låta AI läsa dina kontrakt och skapa deals automatiskt
            </p>
            <Button variant="premium" onClick={() => { onOpenChange(false); onUpgradeClick(); }}>
              <Crown className="h-4 w-4" />
              Se prisplaner
            </Button>
          </div>
        ) : !hasUploadsLeft ? (
          <div className="py-8 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-destructive/10 mb-4">
              <AlertTriangle className="h-8 w-8 text-destructive" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Du har nått månadens gräns</h3>
            <p className="text-muted-foreground mb-4">
              Du har använt alla {planLimits.aiUploadsPerMonth} AI-uppladdningar denna månad.
              Uppgradera till Pro för obegränsade uppladdningar.
            </p>
            <Button variant="premium" onClick={() => { onOpenChange(false); onUpgradeClick(); }}>
              <Crown className="h-4 w-4" />
              Uppgradera till Pro
            </Button>
          </div>
        ) : !parsedData ? (
          <div className="space-y-4">
            <DropZone 
              onFileDrop={handleFileDrop}
              accept=".pdf,.png,.jpg,.jpeg,.webp"
              disabled={parsing}
            >
              {parsing ? (
                <div className="py-4">
                  <Loader2 className="h-12 w-12 mx-auto mb-4 text-primary animate-spin" />
                  <p className="text-lg font-medium">Analyserar dokument...</p>
                  <p className="text-sm text-muted-foreground">AI läser av innehållet</p>
                </div>
              ) : (
                <div className="py-4">
                  <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-lg font-medium">Dra och släpp eller klicka för att välja</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    PDF, PNG, JPG • Max 10MB
                  </p>
                </div>
              )}
            </DropZone>
            
            {error && (
              <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            
            {uploadsRemaining !== Infinity && (
              <p className="text-sm text-muted-foreground text-center">
                {uploadsRemaining} AI-uppladdningar kvar denna månad
              </p>
            )}
            
            <div className="grid grid-cols-3 gap-3 pt-4 border-t">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <FileText className="h-4 w-4" />
                <span>Kontrakt</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Mail className="h-4 w-4" />
                <span>Mail-screenshot</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <FileImage className="h-4 w-4" />
                <span>Offerter</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <Alert>
              <Sparkles className="h-4 w-4" />
              <AlertTitle>AI har extraherat följande information</AlertTitle>
              <AlertDescription>
                Granska och justera innan du skapar dealen
              </AlertDescription>
            </Alert>
            
            <div className="grid gap-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Brand</Label>
                  <Input 
                    value={parsedData.brand || ''} 
                    onChange={(e) => setParsedData(prev => ({ ...prev, brand: e.target.value }))}
                  />
                </div>
                <div>
                  <Label>Ersättning</Label>
                  <div className="flex gap-2">
                    <Input 
                      type="number"
                      value={parsedData.amount || ''} 
                      onChange={(e) => setParsedData(prev => ({ ...prev, amount: Number(e.target.value) }))}
                      className="flex-1"
                    />
                    <Select 
                      value={parsedData.currency || 'SEK'}
                      onValueChange={(v) => setParsedData(prev => ({ ...prev, currency: v }))}
                      className="w-24"
                    >
                      {CURRENCIES.map(c => (
                        <option key={c.value} value={c.value}>{c.label}</option>
                      ))}
                    </Select>
                  </div>
                </div>
              </div>
              
              <div>
                <Label>Plattformar</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {PLATFORMS.map(p => (
                    <Button
                      key={p.value}
                      variant={parsedData.platforms?.includes(p.value) ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => {
                        const current = parsedData.platforms || [];
                        const updated = current.includes(p.value)
                          ? current.filter(x => x !== p.value)
                          : [...current, p.value];
                        setParsedData(prev => ({ ...prev, platforms: updated }));
                      }}
                    >
                      <p.icon className="h-4 w-4" />
                      {p.label}
                    </Button>
                  ))}
                </div>
              </div>
              
              {parsedData.deliverables?.length > 0 && (
                <div>
                  <Label>Deliverables ({parsedData.deliverables.length})</Label>
                  <div className="mt-2 space-y-2">
                    {parsedData.deliverables.map((del, i) => (
                      <div key={i} className="flex items-center gap-2 p-2 rounded-md bg-muted">
                        <PlatformIcon platform={del.platform} size={16} />
                        <span className="flex-1 text-sm">{del.description}</span>
                        <span className="text-xs text-muted-foreground">{formatDate(del.deadline)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              <div>
                <Label>Anteckningar</Label>
                <Textarea 
                  value={parsedData.notes || ''} 
                  onChange={(e) => setParsedData(prev => ({ ...prev, notes: e.target.value }))}
                  rows={2}
                />
              </div>
            </div>
            
            <DialogFooter>
              <Button variant="outline" onClick={resetModal}>
                Börja om
              </Button>
              <Button onClick={handleConfirm}>
                <Check className="h-4 w-4" />
                Skapa deal
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

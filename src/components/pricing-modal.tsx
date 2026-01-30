const PricingModal = ({ open, onOpenChange, currentPlan, onSelectPlan }) => {
  const [selectedPlan, setSelectedPlan] = useState(null);
  
  if (selectedPlan) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-md">
          <StripeCheckout 
            plan={selectedPlan}
            onSuccess={(plan) => {
              onSelectPlan(plan);
              setSelectedPlan(null);
              onOpenChange(false);
            }}
            onCancel={() => setSelectedPlan(null)}
          />
        </DialogContent>
      </Dialog>
    );
  }
  
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle className="text-2xl text-center">Välj din plan</DialogTitle>
          <DialogDescription className="text-center">
            Skala upp din deal-hantering med AI-driven automation
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid md:grid-cols-3 gap-4 mt-6">
          {Object.values(STRIPE_PRICING).map((plan) => (
            <Card 
              key={plan.id} 
              className={cn(
                'relative overflow-hidden transition-all',
                plan.id === 'pro' && 'border-amber-500 shadow-amber-500/20 shadow-lg',
                currentPlan === plan.id && 'ring-2 ring-primary'
              )}
            >
              {plan.id === 'pro' && (
                <div className="absolute top-0 right-0 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-medium px-3 py-1 rounded-bl-lg">
                  Populärast
                </div>
              )}
              
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {plan.id === 'pro' && <Crown className="h-5 w-5 text-amber-500" />}
                  {plan.name}
                </CardTitle>
                <div className="mt-2">
                  <span className="text-3xl font-bold">{plan.price}</span>
                  <span className="text-muted-foreground"> kr/mån</span>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4">
                <ul className="space-y-2">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <Check className="h-4 w-4 text-emerald-500 mt-0.5 shrink-0" />
                      {feature}
                    </li>
                  ))}
                  {plan.limitations.map((limitation, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <X className="h-4 w-4 mt-0.5 shrink-0" />
                      {limitation}
                    </li>
                  ))}
                </ul>
              </CardContent>
              
              <CardFooter>
                {currentPlan === plan.id ? (
                  <Button variant="outline" className="w-full" disabled>
                    Nuvarande plan
                  </Button>
                ) : plan.id === 'free' ? (
                  <Button variant="outline" className="w-full" disabled>
                    Gratis
                  </Button>
                ) : (
                  <Button 
                    variant={plan.id === 'pro' ? 'premium' : 'default'}
                    className="w-full"
                    onClick={() => setSelectedPlan(plan.id)}
                  >
                    Uppgradera
                  </Button>
                )}
              </CardFooter>
            </Card>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
};

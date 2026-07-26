import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, ArrowRightLeft, TrendingDown, TrendingUp, Tag, Paperclip, CreditCard, Mic, Sparkles, CheckCircle2 } from 'lucide-react';
import type { Account } from '@/services/accountService';
import { transactionService } from '@/services/transactionService';
import { useCurrency } from '@/context/CurrencyContext';
import { useVoiceRecognition } from '@/hooks/useVoiceRecognition';

interface AddTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  accounts: Account[];
  onSuccess: () => void;
  defaultAccountId?: string;
  initialType?: 'EXPENSE' | 'INCOME' | 'TRANSFER';
  autoStartVoice?: boolean;
}

const CATEGORIES = [
  'Food & Dining',
  'Groceries',
  'Housing & Rent',
  'Utilities',
  'Transportation',
  'Entertainment',
  'Shopping',
  'Health & Medical',
  'Salary & Income',
  'Investments',
  'Transfer',
  'General',
];

const PAYMENT_METHODS = ['UPI', 'Credit Card', 'Debit Card', 'Net Banking', 'Cash', 'Other'];

export default function AddTransactionModal({
  isOpen,
  onClose,
  accounts,
  onSuccess,
  defaultAccountId,
  initialType = 'EXPENSE',
}: AddTransactionModalProps) {
  const { currencyInfo, format, convertToBase } = useCurrency();
  const [step, setStep] = useState<number>(1);
  const [type, setType] = useState<'EXPENSE' | 'INCOME' | 'TRANSFER'>(initialType);
  const [accountId, setAccountId] = useState<string>('');
  const [toAccountId, setToAccountId] = useState<string>('');
  const [amount, setAmount] = useState<string>('');
  const [category, setCategory] = useState<string>('General');
  const [merchant, setMerchant] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [paymentMethod, setPaymentMethod] = useState<string>('UPI');
  const [tagsInput, setTagsInput] = useState<string>('');
  const [receiptUrl, setReceiptUrl] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [voiceSuccessMsg, setVoiceSuccessMsg] = useState<string | null>(null);
  const [isParsingVoice, setIsParsingVoice] = useState<boolean>(false);

  const handleVoiceTranscript = async (text: string) => {
    try {
      setIsParsingVoice(true);
      setError(null);
      const parsed = await transactionService.parseVoiceTransaction(text);
      if (parsed) {
        if (parsed.amount > 0) setAmount(parsed.amount.toString());
        if (parsed.merchant) setMerchant(parsed.merchant);
        if (parsed.category) setCategory(parsed.category);
        if (parsed.type) setType(parsed.type);
        if (parsed.description) setDescription(parsed.description);
        if (parsed.paymentMethod) setPaymentMethod(parsed.paymentMethod);
        setVoiceSuccessMsg(`Extracted via Gemini AI: "${text}"`);
        setStep(2);
      }
    } catch (err: any) {
      setError('Could not extract details from voice input. Please enter manually.');
    } finally {
      setIsParsingVoice(false);
    }
  };

  const { isListening, startListening, stopListening, error: voiceError } = useVoiceRecognition({
    onTranscript: handleVoiceTranscript,
    onError: (err) => setError(`Voice error: ${err}`),
  });

  useEffect(() => {
    if (isOpen) {
      setError(null);
      setVoiceSuccessMsg(null);
      setStep(1);
      setType(initialType);
      
      const defaultAcc = defaultAccountId || accounts.find(a => a.isDefault)?.id || accounts[0]?.id || '';
      setAccountId(defaultAcc);
      
      const otherAcc = accounts.find(a => a.id !== defaultAcc)?.id || '';
      setToAccountId(otherAcc);
    }
  }, [isOpen, defaultAccountId, accounts, initialType]);


  const handleSubmit = async () => {
    setError(null);

    if (!amount || parseFloat(amount) <= 0) {
      setError('Please enter a valid amount greater than 0');
      return;
    }

    if (!accountId) {
      setError('Please select an account');
      return;
    }

    if (type === 'TRANSFER') {
      if (!toAccountId) {
        setError('Please select a destination account for transfer');
        return;
      }
      if (accountId === toAccountId) {
        setError('Source and destination accounts must be different');
        return;
      }
    }

    try {
      setLoading(true);

      const amountInUSD = convertToBase(parseFloat(amount));

      if (type === 'TRANSFER') {
        await transactionService.transfer({
          fromAccountId: accountId,
          toAccountId,
          amount: amountInUSD,
          description: description || `Transfer to ${accounts.find(a => a.id === toAccountId)?.name || 'Account'}`,
          date,
          category: 'Transfer',
        });
      } else {
        const tags = tagsInput.split(',').map(t => t.trim()).filter(Boolean);
        await transactionService.createTransaction({
          accountId,
          amount: amountInUSD,
          type,
          category,
          merchant: merchant || undefined,
          description: description || undefined,
          date,
          paymentMethod,
          tags,
          receiptUrl: receiptUrl || undefined,
          notes: notes || undefined,
        });
      }

      onSuccess();
      onClose();
      // Reset form
      setAmount('');
      setDescription('');
      setMerchant('');
      setNotes('');
      setTagsInput('');
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to save transaction');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[540px] rounded-2xl p-6">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-2xl font-bold flex items-center gap-2">
              {type === 'EXPENSE' && <TrendingDown className="h-6 w-6 text-red-500" />}
              {type === 'INCOME' && <TrendingUp className="h-6 w-6 text-emerald-500" />}
              {type === 'TRANSFER' && <ArrowRightLeft className="h-6 w-6 text-purple-500" />}
              {step === 1 ? 'Step 1: Select Type & Account' : 'Step 2: Enter Details'}
            </DialogTitle>

            <Button
              type="button"
              variant={isListening ? 'destructive' : 'outline'}
              size="sm"
              onClick={isListening ? stopListening : startListening}
              className={`rounded-xl font-bold gap-1.5 text-xs transition-all ${
                isListening ? 'animate-pulse' : 'hover:bg-primary/10 hover:text-primary'
              }`}
              title="Speak transaction command (e.g. 'Spent $20 on coffee')"
            >
              <Mic className={`h-4 w-4 ${isListening ? 'animate-bounce' : 'text-primary'}`} />
              <span>{isListening ? 'Listening...' : 'Voice Input'}</span>
            </Button>
          </div>

          <DialogDescription className="text-sm font-medium">
            {step === 1 ? 'Choose transaction type or click Voice Input to dictate.' : 'Provide transaction amount, merchant, and notes.'}
          </DialogDescription>
        </DialogHeader>

        {isListening && (
          <div className="p-3 rounded-xl bg-primary/10 border border-primary/30 text-primary text-xs font-semibold flex items-center gap-2 animate-pulse">
            <Mic className="h-4 w-4 text-primary animate-spin" />
            <span>Listening... Speak naturally (e.g. "Spent 20 dollars on coffee at Starbucks")</span>
          </div>
        )}

        {isParsingVoice && (
          <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/30 text-purple-600 dark:text-purple-400 text-xs font-semibold flex items-center gap-2">
            <Sparkles className="h-4 w-4 animate-spin text-purple-500" />
            <span>Parsing speech with Gemini AI...</span>
          </div>
        )}

        {voiceSuccessMsg && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
            <span>{voiceSuccessMsg}</span>
          </div>
        )}

        {error && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs font-semibold">
            {error}
          </div>
        )}

        {step === 1 ? (
          <div className="space-y-6 py-2">
            {/* Transaction Type Buttons */}
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Transaction Type</Label>
              <div className="grid grid-cols-3 gap-3">
                <Button
                  type="button"
                  variant={type === 'EXPENSE' ? 'default' : 'outline'}
                  className={`h-14 rounded-xl font-bold flex flex-col items-center justify-center gap-1 ${
                    type === 'EXPENSE' ? 'bg-red-500 hover:bg-red-600 text-white' : ''
                  }`}
                  onClick={() => { setType('EXPENSE'); setCategory('Food & Dining'); }}
                >
                  <TrendingDown className="h-5 w-5" />
                  <span>Expense</span>
                </Button>

                <Button
                  type="button"
                  variant={type === 'INCOME' ? 'default' : 'outline'}
                  className={`h-14 rounded-xl font-bold flex flex-col items-center justify-center gap-1 ${
                    type === 'INCOME' ? 'bg-emerald-500 hover:bg-emerald-600 text-white' : ''
                  }`}
                  onClick={() => { setType('INCOME'); setCategory('Salary & Income'); }}
                >
                  <TrendingUp className="h-5 w-5" />
                  <span>Income</span>
                </Button>

                <Button
                  type="button"
                  variant={type === 'TRANSFER' ? 'default' : 'outline'}
                  className={`h-14 rounded-xl font-bold flex flex-col items-center justify-center gap-1 ${
                    type === 'TRANSFER' ? 'bg-purple-600 hover:bg-purple-700 text-white' : ''
                  }`}
                  onClick={() => { setType('TRANSFER'); setCategory('Transfer'); }}
                >
                  <ArrowRightLeft className="h-5 w-5" />
                  <span>Transfer</span>
                </Button>
              </div>
            </div>

            {/* Account Selection */}
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  {type === 'TRANSFER' ? 'From Account' : 'Account'}
                </Label>
                <Select value={accountId} onValueChange={setAccountId}>
                  <SelectTrigger className="rounded-xl h-11">
                    <SelectValue placeholder="Select account" />
                  </SelectTrigger>
                  <SelectContent>
                    {accounts.map(acc => (
                      <SelectItem key={acc.id} value={acc.id}>
                        {acc.name} ({acc.type}) — {format(acc.currentBalance)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {type === 'TRANSFER' && (
                <div className="space-y-2">
                  <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">To Account</Label>
                  <Select value={toAccountId} onValueChange={setToAccountId}>
                    <SelectTrigger className="rounded-xl h-11">
                      <SelectValue placeholder="Select destination account" />
                    </SelectTrigger>
                    <SelectContent>
                      {accounts.filter(a => a.id !== accountId).map(acc => (
                        <SelectItem key={acc.id} value={acc.id}>
                          {acc.name} ({acc.type}) — {format(acc.currentBalance)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Amount ({currencyInfo.symbol} {currencyInfo.code})</Label>
                <Input
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="rounded-xl font-bold text-lg h-11"
                  autoFocus
                />
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Date</Label>
                <Input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="rounded-xl h-11"
                />
              </div>
            </div>

            {type !== 'TRANSFER' && (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Category</Label>
                  <Select value={category} onValueChange={setCategory}>
                    <SelectTrigger className="rounded-xl h-11">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map(cat => (
                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Merchant / Payee</Label>
                  <Input
                    placeholder="e.g. Starbucks, Amazon, Employer"
                    value={merchant}
                    onChange={(e) => setMerchant(e.target.value)}
                    className="rounded-xl h-11"
                  />
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Description</Label>
              <Input
                placeholder="e.g. Weekly coffee run, Monthly rent"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="rounded-xl h-11"
              />
            </div>

            {type !== 'TRANSFER' && (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Payment Method</Label>
                  <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                    <SelectTrigger className="rounded-xl h-11">
                      <SelectValue placeholder="Method" />
                    </SelectTrigger>
                    <SelectContent>
                      {PAYMENT_METHODS.map(pm => (
                        <SelectItem key={pm} value={pm}>{pm}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Tags (comma separated)</Label>
                  <Input
                    placeholder="e.g. travel, work, personal"
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    className="rounded-xl h-11"
                  />
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Notes / AI Context</Label>
              <Textarea
                placeholder="Optional notes or context for AI copilot..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="rounded-xl resize-none h-20"
              />
            </div>
          </div>
        )}

        <DialogFooter className="flex justify-between items-center pt-4">
          {step === 2 ? (
            <Button variant="outline" onClick={() => setStep(1)} className="rounded-xl font-bold">
              Back
            </Button>
          ) : (
            <Button variant="outline" onClick={onClose} className="rounded-xl font-bold">
              Cancel
            </Button>
          )}

          {step === 1 ? (
            <Button onClick={() => setStep(2)} className="rounded-xl font-bold bg-primary text-primary-foreground">
              Next Step &rarr;
            </Button>
          ) : (
            <Button disabled={loading} onClick={handleSubmit} className="rounded-xl font-bold px-6">
              {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Save Transaction
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

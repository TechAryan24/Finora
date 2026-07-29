import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { UploadCloud, FileText, CheckCircle2 } from 'lucide-react';

interface ReceiptUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUploadReceipt: (base64Image: string, mimeType: string, promptMessage: string) => void;
}

export const ReceiptUploadModal: React.FC<ReceiptUploadModalProps> = ({
  isOpen,
  onClose,
  onUploadReceipt
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const customPrompt = 'Analyze this uploaded receipt and summarize total spent, items, and merchant.';

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
  };

  const handleSubmit = () => {
    if (!selectedFile) return;

    const reader = new FileReader();
    reader.onload = () => {
      const base64Data = (reader.result as string).split(',')[1];
      onUploadReceipt(base64Data, selectedFile.type, customPrompt);
      onClose();
      setSelectedFile(null);
      setPreviewUrl(null);
    };
    reader.readAsDataURL(selectedFile);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[450px] rounded-2xl">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" /> Receipt OCR Analysis
          </DialogTitle>
          <DialogDescription className="text-xs">
            Upload a receipt image for Vision AI to extract merchant, total, line items, and date.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {!previewUrl ? (
            <label className="border-2 border-dashed border-border/70 hover:border-primary/50 rounded-2xl p-6 flex flex-col items-center justify-center cursor-pointer bg-muted/20 transition-all">
              <UploadCloud className="h-10 w-10 text-primary mb-2 animate-bounce" />
              <p className="text-xs font-bold text-foreground">Click to upload receipt image</p>
              <p className="text-[10px] text-muted-foreground font-semibold mt-1">PNG, JPG, JPEG up to 10MB</p>
              <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
            </label>
          ) : (
            <div className="space-y-3">
              <div className="relative rounded-2xl overflow-hidden border border-border/60 max-h-[200px] flex items-center justify-center bg-black/5">
                <img src={previewUrl} alt="Receipt preview" className="object-contain max-h-[200px]" />
              </div>
              <div className="flex items-center justify-between text-xs font-semibold text-emerald-500">
                <span className="flex items-center gap-1"><CheckCircle2 className="h-4 w-4" /> Ready for AI Scan</span>
                <Button variant="ghost" size="sm" onClick={() => { setSelectedFile(null); setPreviewUrl(null); }} className="text-xs">Change File</Button>
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" onClick={onClose} className="rounded-xl text-xs">Cancel</Button>
          <Button disabled={!selectedFile} onClick={handleSubmit} className="rounded-xl text-xs font-bold bg-primary text-primary-foreground">
            Analyze Receipt
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

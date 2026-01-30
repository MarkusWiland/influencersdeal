import { AIUploadWizard } from "../_components/ai-upload/ai-upload-wizard"

export const metadata = {
  title: 'Ladda upp deal | DealFlow'
}

export default function UploadDealPage() {
  return (
    <div className="container max-w-4xl py-8">
      <AIUploadWizard />
    </div>
  )
}
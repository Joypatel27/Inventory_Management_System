import ClientAssetForm from "./ClientAssetForm";

interface EditAssetFormProps {
  asset: any;
  onBack: () => void;
  onUpdate: (formData: FormData) => void;
}

const EditAssetForm = ({ asset, onBack, onUpdate }: EditAssetFormProps) => {
  return (
    <ClientAssetForm
      mode="edit"
      asset={asset}
      onBack={onBack}
      onSubmit={onUpdate}
    />
  );
};

export default EditAssetForm;

import ClientAssetForm from "./ClientAssetForm";

interface AddAssetFormProps {
  onBack: () => void;
  onCreate: (formData: FormData) => void;
}

const AddAssetForm = ({ onBack, onCreate }: AddAssetFormProps) => {
  return <ClientAssetForm mode="add" onBack={onBack} onSubmit={onCreate} />;
};

export default AddAssetForm;

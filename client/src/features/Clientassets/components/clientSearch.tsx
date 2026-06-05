import Search from "../../../components/ui/Search";

interface ClientSearchProps {
  value: string;
  onChange: (val: string) => void;
}

const ClientSearch = ({ value, onChange }: ClientSearchProps) => {
  return (
    <Search
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder="Search..."
      variant="page"
      className="w-[250px]"
    />
  );
};

export default ClientSearch;
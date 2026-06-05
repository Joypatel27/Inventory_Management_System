import { useState, useEffect } from "react";
import GlobalFilter, {
  type FilterSection,
} from "../../../components/ui/GlobalFilter";

import { LayoutGrid, Layers, CheckCircle2 } from "lucide-react";
import {
  fetchCategoriesApi,
  fetchSubCategoriesApi,
  fetchStatusesApi,
} from "../../../services/inventoryApi";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onApply: (filters: any) => void;
}

const InventoryFilter = ({ isOpen, onClose, onApply }: Props) => {
  const [categories, setCategories] = useState<any[]>([]);
  const [subCategories, setSubCategories] = useState<any[]>([]);
  const [statuses, setStatuses] = useState<string[]>([]);

  useEffect(() => {
    Promise.all([
      fetchCategoriesApi(),
      fetchSubCategoriesApi(),
      fetchStatusesApi(),
    ])
      .then(([cats, subs, stats]) => {
        setCategories(cats);
        setSubCategories(subs);
        setStatuses(stats);
      })
      .catch((err) => console.error("Error loading categories/subcategories/statuses in filter:", err));
  }, []);

  const sections: FilterSection[] = [
    {
      key: "category",
      label: "Category",
      icon: <LayoutGrid className="w-[18px] h-[18px]" />,
      searchPlaceholder: "Search categories...",
      type: "checkbox",
      options: categories.map((cat) => ({
        label: cat.name,
        value: cat.id,
      })),
    },
    {
      key: "subCategory",
      label: "Sub-category",
      icon: <Layers className="w-[18px] h-[18px]" />,
      searchPlaceholder: "Search sub-categories...",
      type: "grouped-checkbox",
      options: categories.map((cat) => {
        const items = subCategories
          .filter((sub) => sub.categoryId === cat.id)
          .map((sub) => ({ label: sub.name, value: sub.id }));
        return {
          group: cat.name,
          items,
        };
      }).filter((g) => g.items.length > 0),
    },
    {
      key: "status",
      label: "Status",
      icon: <CheckCircle2 className="w-[18px] h-[18px]" />,
      searchPlaceholder: "Search status...",
      type: "checkbox",
      options: statuses.map((status) => ({
        label: status === "Under_Repair" ? "Under repair" : status,
        value: status,
      })),
    },
  ];

  return (
    <GlobalFilter
      isOpen={isOpen}
      onClose={onClose}
      sections={sections}
      onApply={onApply}
    />
  );
};

export default InventoryFilter;
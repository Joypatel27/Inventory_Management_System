import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Plus, Trash2, Pencil } from "lucide-react";
import type { AppDispatch, RootState } from "../../../app/store";
import Search from "../../../components/ui/Search";
import EmptyState from "../../../components/ui/EmptyState";
import Button from "../../../components/ui/Button";
import emptyStateCategory from "../../../assets/emptyStateCategory.svg";
import AddCategoryForm from "./AddCategoryForm";
import DeleteCategoryModal from "./DeleteCategoryModal";
import { showToast } from "../../../components/ui/Toast";
import {
  setSearchTerm, fetchCategories, fetchSubcategories,
  addCategoryAsync, addSubcategoryAsync, deleteCategoryAsync, deleteSubcategoryAsync,
  editCategoryAsync, editSubcategoryAsync
} from "../settingsSlice";

const GeneralTab = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { searchTerm, categories, subcategories, isSaving, error, categoriesError, subcategoriesError } = useSelector((state: RootState) => state.settings);

  // Replaced Redux modal management with efficient Local State
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(() => {
    return localStorage.getItem("settings_selected_category_id");
  });
  const [addModal, setAddModal] = useState({ isOpen: false, mode: "category" as "category" | "subcategory", isEdit: false, entityId: "", initialValue: "" });
  const [delModal, setDelModal] = useState({ isOpen: false, mode: "category" as "category" | "subcategory", entityId: "", entityName: "" });

  useEffect(() => {
    if (selectedCategoryId) {
      localStorage.setItem("settings_selected_category_id", selectedCategoryId);
    } else {
      localStorage.removeItem("settings_selected_category_id");
    }
  }, [selectedCategoryId]);

  useEffect(() => {
    dispatch(fetchCategories());
    dispatch(fetchSubcategories());
  }, [dispatch]);

  const activeCategory = useMemo(() => categories.find((c) => c.category_id === selectedCategoryId) ?? null, [categories, selectedCategoryId]);
  const activeSubcategories = useMemo(() => subcategories.filter((s) => s.category_id === selectedCategoryId), [subcategories, selectedCategoryId]);
  const filteredCategories = useMemo(() => {
    const trimmed = searchTerm.trim().toLowerCase();
    return !trimmed ? categories : categories.filter((c) => c.name.toLowerCase().includes(trimmed));
  }, [categories, searchTerm]);

  if (error) return <div className="py-5 text-red-500">{error}</div>;

  return (
    <>
      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
        {(categoriesError || subcategoriesError) && (
          <div className="border-b border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
            {categoriesError || subcategoriesError}
          </div>
        )}
        <div className="grid min-h-[380px] lg:grid-cols-[minmax(0,280px)_1fr]">
          <section className="flex flex-col border-b border-gray-200 bg-white px-4 pb-5 pt-4 sm:px-5 sm:pb-6 sm:pt-5 lg:border-b-0 lg:border-r">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-bold text-gray-900">Categories</h2>
              <Button onClick={() => setAddModal({ isOpen: true, mode: "category", isEdit: false, entityId: "", initialValue: "" })} className="h-8 w-8 shrink-0 transition" icon={<Plus size={18} strokeWidth={2.5} />} />
            </div>
            <Search className="mt-4 w-full" variant="page" value={searchTerm} onChange={(e) => dispatch(setSearchTerm(e.target.value))} placeholder="Search Category..." />

            <div className="mt-5 flex flex-col gap-4">
              {filteredCategories.length > 0 ? filteredCategories.map((category) => {
                const selected = category.category_id === activeCategory?.category_id;
                return (
                  <div key={category.category_id} className={`flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-3 text-left text-sm transition ${selected ? "border-blue-600 bg-blue-50 font-medium text-blue-600" : "border-transparent font-normal text-gray-900 hover:bg-gray-50"}`}>
                    <button onClick={() => setSelectedCategoryId(category.category_id)} className="min-w-0 flex-1 truncate text-left">{category.name}</button>
                    {selected && (
                      <Button onClick={(e) => { e.stopPropagation(); setAddModal({ isOpen: true, mode: "category", isEdit: true, entityId: category.category_id, initialValue: category.name }); }} className="!bg-transparent !text-gray-400 hover:!bg-blue-100 hover:!text-gray-600 border-0 p-1" icon={<Pencil size={16} strokeWidth={2} />} />
                    )}
                  </div>
                );
              }) : <div className="rounded-lg border border-dashed bg-gray-50 px-3 py-4 text-center text-sm text-gray-500">No categories found.</div>}
            </div>
          </section>

          <section className="flex min-h-[320px] flex-col bg-white px-4 pb-5 pt-4 sm:px-6 sm:pb-6 lg:min-h-0">
            {activeCategory ? (
              <>
                <h2 className="text-base font-bold text-gray-900">{activeCategory.name}</h2>
                <p className="mt-1.5 text-sm font-semibold text-gray-500">Sub-categories</p>
                <div className="mt-5">
                  {activeSubcategories.length > 0 ? (
                    <div className="flex flex-col gap-3">
                      {activeSubcategories.map((sub) => (
                        <div key={sub.sub_category_id} className="flex items-center justify-between gap-3 rounded-lg border px-4 py-3">
                          <span className="text-sm font-medium text-gray-900">{sub.name}</span>
                          <div className="flex shrink-0 items-center gap-0.5">
                            <Button onClick={() => setAddModal({ isOpen: true, mode: "subcategory", isEdit: true, entityId: sub.sub_category_id, initialValue: sub.name })} className="!bg-transparent !text-gray-400 hover:!bg-gray-100 hover:!text-gray-600 border-0 p-2" icon={<Pencil size={16} strokeWidth={1.75} />} />
                            <Button onClick={() => setDelModal({ isOpen: true, mode: "subcategory", entityId: sub.sub_category_id, entityName: sub.name })} className="!bg-transparent !text-red-500 hover:!bg-red-50 border-0 p-2" icon={<Trash2 size={16} />} />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : <div className="rounded-lg border border-dashed bg-gray-50 px-4 py-8 text-center text-sm text-gray-500">No sub-categories.</div>}
                  <Button onClick={() => setAddModal({ isOpen: true, mode: "subcategory", isEdit: false, entityId: "", initialValue: "" })} className="mt-4 w-full border-dashed py-3.5 text-sm hover:border-blue-400 hover:bg-blue-50/60 hover:text-blue-600" variant="outline" text="Add Sub Categories" icon={<Plus size={18} strokeWidth={2} />} />
                </div>
              </>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center py-8">
                <EmptyState icon={<img src={emptyStateCategory} alt="" className="h-[300px] w-[300px] object-cover" />} title="Select a category" description="Choose a category from the left to manage its sub-categories." />
              </div>
            )}
          </section>
        </div>
      </div>

      <AddCategoryForm
        isOpen={addModal.isOpen} mode={addModal.mode} isEdit={addModal.isEdit} initialValue={addModal.initialValue} categoryName={activeCategory?.name} isSaving={isSaving}
        onClose={() => setAddModal((prev) => ({ ...prev, isOpen: false }))}
        onSave={(value) => {
          if (addModal.isEdit) {
            if (addModal.mode === "category") {
              dispatch(editCategoryAsync({ category_id: addModal.entityId, name: value }))
                .unwrap()
                .then(() => {
                  showToast({ message: "Category Edited Successfully", type: "success" });
                })
                .catch(() => {
                  showToast({ message: "Failed to edit category", type: "error" });
                });
            } else {
              dispatch(editSubcategoryAsync({ sub_category_id: addModal.entityId, name: value }))
                .unwrap()
                .then(() => {
                  showToast({ message: "Sub-Category Edited Successfully", type: "success" });
                })
                .catch(() => {
                  showToast({ message: "Failed to edit sub-category", type: "error" });
                });
            }
          } else {
            if (addModal.mode === "category") {
              dispatch(addCategoryAsync(value))
                .unwrap()
                .then(() => {
                  showToast({ message: "Category Added Successfully", type: "success" });
                })
                .catch(() => {
                  showToast({ message: "Failed to add category", type: "error" });
                });
            }
            if (addModal.mode === "subcategory" && activeCategory?.category_id) {
              dispatch(addSubcategoryAsync({ category_id: activeCategory.category_id, name: value }))
                .unwrap()
                .then(() => {
                  showToast({ message: "Sub-Category Added Successfully", type: "success" });
                })
                .catch(() => {
                  showToast({ message: "Failed to add sub-category", type: "error" });
                });
            }
          }
          setAddModal((prev) => ({ ...prev, isOpen: false }));
        }}
      />

      <DeleteCategoryModal
        isOpen={delModal.isOpen} title={delModal.mode === "subcategory" ? "Delete sub-category?" : "Delete category?"}
        message={<>Are you sure you want to delete <strong>{delModal.entityName}</strong>?</>} isDeleting={isSaving}
        onClose={() => setDelModal((prev) => ({ ...prev, isOpen: false }))}
        onConfirm={() => {
          if (delModal.mode === "category") {
            dispatch(deleteCategoryAsync(delModal.entityId))
              .unwrap()
              .then(() => {
                showToast({ message: "Category Deleted Successfully", type: "success" });
                if (selectedCategoryId === delModal.entityId) setSelectedCategoryId(null);
              })
              .catch(() => {
                showToast({ message: "Failed to delete category", type: "error" });
              });
          } else {
            dispatch(deleteSubcategoryAsync(delModal.entityId))
              .unwrap()
              .then(() => {
                showToast({ message: "Sub-Category Deleted Successfully", type: "success" });
              })
              .catch(() => {
                showToast({ message: "Failed to delete sub-category", type: "error" });
              });
          }
          setDelModal((prev) => ({ ...prev, isOpen: false }));
        }}
      />
    </>
  );
};
export default GeneralTab;

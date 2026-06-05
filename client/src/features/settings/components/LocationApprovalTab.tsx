const LocationApprovalTab = () => {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="rounded-lg border border-gray-200 bg-gray-50 p-6">
        <h3 className="text-base font-semibold text-gray-800">Recently deleted</h3>
        <p className="mt-2 text-sm text-gray-500">
          Categories and sub-categories removed from the system appear here for review and recovery.
        </p>
      </div>
      <div className="rounded-lg border border-gray-200 bg-gray-50 p-6">
        <h3 className="text-base font-semibold text-gray-800">Restore or purge</h3>
        <p className="mt-2 text-sm text-gray-500">
          Restore items to General or permanently delete them after the retention period.
        </p>
      </div>
    </div>
  );
};

export default LocationApprovalTab;

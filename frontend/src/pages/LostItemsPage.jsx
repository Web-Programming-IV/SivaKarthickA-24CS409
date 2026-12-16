import ItemsCollectionPage from "./ItemsCollectionPage.jsx";

function LostItemsPage() {
  return (
    <ItemsCollectionPage
      type="lost"
      title="Lost Items"
      subtitle="Browse belongings reported missing across the campus."
      emptyTitle="No lost items reported"
      emptyDesc="No missing items have been posted yet. If you lost something, submit a report."
    />
  );
}

export default LostItemsPage;

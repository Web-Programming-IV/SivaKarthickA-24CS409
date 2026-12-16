import ItemsCollectionPage from "./ItemsCollectionPage.jsx";

function AllItemsPage() {
  return (
    <ItemsCollectionPage
      title="All Reported Items"
      subtitle="Browse every lost and found report stored live in MongoDB Atlas."
      emptyTitle="No items reported yet"
      emptyDesc="The campus database has no lost or found records right now. Submit the first report!"
    />
  );
}

export default AllItemsPage;

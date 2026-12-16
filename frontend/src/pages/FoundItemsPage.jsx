import ItemsCollectionPage from "./ItemsCollectionPage.jsx";

function FoundItemsPage() {
  return (
    <ItemsCollectionPage
      type="found"
      title="Found Items"
      subtitle="Check items found around campus and claim what belongs to you."
      emptyTitle="No found items reported"
      emptyDesc="No found items are listed right now. Found something on campus? Help return it!"
    />
  );
}

export default FoundItemsPage;

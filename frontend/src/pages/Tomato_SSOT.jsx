import { useState } from 'react';
import TomatoForm from '../components/TomatoForm';
import RecentTomatoes from '../components/RecentTomatoes';

const Tomato_SSOT = () => {
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <>
      <TomatoForm
        userId={1001}
        onTomatoCreated={() => setRefreshKey((prev) => prev + 1)}
      />
      <RecentTomatoes userId={1001} refreshTrigger={refreshKey} />
    </>
  );
};

export default Tomato_SSOT;

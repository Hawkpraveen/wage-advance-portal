
import { Toaster } from "react-hot-toast";
import { Dashboard } from "./pages/Dashboard";

export default function App() {
  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            borderRadius: "12px",
            padding: "12px 16px",
            fontSize: "14px",
          },
        }}
      />

      <Dashboard />
    </>
  );
}

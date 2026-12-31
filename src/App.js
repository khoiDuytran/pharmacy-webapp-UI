import { Route, Routes, BrowserRouter as Router } from "react-router-dom";

import { publicRoutes } from "./routes";
import DefaultLayout from "./layouts/DefautLayout";
import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import { ConfigProvider } from "antd";
import viVN from "antd/locale/vi_VN";
import ScrollToTop from "./components/ScrollToTop";
import antdTheme from "./configs/antdTheme";
import { ToastProvider } from "./contexts/ToastProvider";
import { persistOptions, queryClient } from "./utils/queryClient";

function App() {
  const renderRoutes = (routes) => {
    return routes.map((route, index) => {
      const Page = route.component;
      if (route.children) {
        return (
          <Route
            key={index}
            path={route.path}
            element={
              <DefaultLayout>
                <Page />
              </DefaultLayout>
            }
          >
            {route.children.map((child, childIndex) => {
              const ChildPage = child.component;
              return (
                <Route
                  key={childIndex}
                  path={child.path}
                  element={<ChildPage />}
                />
              );
            })}
          </Route>
        );
      }
      return (
        <Route
          key={index}
          path={route.path}
          element={
            <DefaultLayout>
              <Page />
            </DefaultLayout>
          }
        />
      );
    });
  };

  return (
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={persistOptions}
    >
      <ConfigProvider locale={viVN} theme={antdTheme}>
        <ToastProvider>
          <Router>
            <div className="App">
              <ScrollToTop />
              <Routes>{renderRoutes(publicRoutes)}</Routes>
            </div>
          </Router>
        </ToastProvider>
      </ConfigProvider>
    </PersistQueryClientProvider>
  );
}

export default App;

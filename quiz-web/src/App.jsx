import { BrowserRouter } from "react-router";
import AuthRoutes from "./routes/AuthRoutes";
import TeacherRoutes from "./routes/TeacherRoutes";
import StudentRoutes from "./routes/StudentRoutes";

function App() {
  return (
    <BrowserRouter>
      <AuthRoutes />
      <TeacherRoutes />
      <StudentRoutes />
    </BrowserRouter>
  );
}

export default App;

import { BrowserRouter, Routes, Route, Navigate } from "react-router";
import Homepage from './pages/Homepage';
import ReviewQuiz from "./pages/ReviewQuiz";
import Preview from "./pages/Preview";
import Manage from "./pages/Manage";

function App() {


  return (
    <BrowserRouter>
    <Routes>
      <Route index element={<Homepage/>} />
      <Route path="/review" element={<ReviewQuiz />} />
      <Route path="/preview" element={<Preview />} />
      <Route path="/manage" element={<Manage />} />
      </Routes>
    </BrowserRouter>
     
  )
}

export default App

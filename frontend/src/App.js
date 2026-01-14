
import './App.css';

import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import AllSources from './pages/AllSources';
import MyRounds from './pages/MyRounds';
import Calendar from './pages/Calendar';
import SeedFirestore from './pages/SeedFirestore';
import Navbar from './components/Navbar';



function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path='/' element={<AllSources />} />
          <Route path='/my-rounds' element={<MyRounds />} />
          <Route path='/calendar' element={<Calendar />} />
          <Route path='/seed' element={<SeedFirestore />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;

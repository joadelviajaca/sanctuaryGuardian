import { createContext, useState, useEffect, useContext } from 'react';
import { creatureService } from '../services/creatures.service';

// 1. Creamos el contexto
const CreaturesContext = createContext();

// 2. Hook personalizado para usar el contexto fácilmente
export const useCreatures = () => {
  const context = useContext(CreaturesContext);
  if (!context) throw new Error('useCreatures debe usarse dentro de un CreaturesProvider');
  return context;
};

// 3. El Provider que envolverá la app
export const CreaturesProvider = ({ children }) => {
  const [creatures, setCreatures] = useState([]);

  // Carga inicial
  useEffect(() => {
    loadCreatures();
  }, []);

  const loadCreatures = async () => {
    try {
      const data = await creatureService.getAll();
      setCreatures(data);
    } catch (error) {
      console.error(error);
    }
  };

  const rescueCreature = async (name, species) => {
    const newCreature = { name, species, happiness: 50 };
    try {
      const savedCreature = await creatureService.create(newCreature);
      setCreatures([...creatures, savedCreature]);
    } catch (error) {
      console.error(error);
    }
  };

  const feedCreature = async (creature) => {
    if (creature.happiness >= 100) return;
    const updatedData = { ...creature, happiness: creature.happiness + 10 };
    
    try {
      const result = await creatureService.update(creature.id, updatedData);
      setCreatures(creatures.map(c => c.id === result.id ? result : c));
    } catch (error) {
      console.error(error);
    }
  };

  const releaseCreature = async (id) => {
    try {
      await creatureService.delete(id);
      setCreatures(creatures.filter(c => c.id !== id));
    } catch (error) {
      console.error(error);
    }
  };

  // Exponemos el estado y las funciones
  return (
    <CreaturesContext.Provider value={{ 
      creatures, 
      rescueCreature, 
      feedCreature, 
      releaseCreature 
    }}>
      {children}
    </CreaturesContext.Provider>
  );
};
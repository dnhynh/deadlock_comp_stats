import { useState, useEffect, useMemo } from 'react'
import axios from 'axios'
import './App.css'
import {heroInfo, heroIdToName} from './resources/hero-info';

function App() {
  const [combStats, setCombStats] = useState<any[]>([])

  const HERO_COUNT = Object.keys(heroIdToName).length;
  console.log('hero count: ', HERO_COUNT)

  const encodeToVector = (heroIds: number[]): number[] => {
    const vec = Array(HERO_COUNT).fill(0);
    for (const id of heroIds) {
      vec[id - 1] = 1;
    }
    return vec;
  }

  /**
   * Convert hero comps → vectors once
   */
  const vectorizedCombStats = useMemo(() => {
    return combStats.map(stat => ({
      ...stat,
      hero_vector: encodeToVector(stat.hero_ids)
    }));
  }, [combStats]);

   /**
   * Aggregate hero counts from vectors (safe & deterministic)
   */
  const heroCount = useMemo<Record<string, number>>(() => {
    const counts: Record<string, number> = {};

    for (const stat of vectorizedCombStats) {
      for (let i = 0; i < stat.hero_vector.length; i++) {
        if (stat.hero_vector[i] === 1) {
          const heroName = heroIdToName[i];
          if(heroName) {
            counts[heroName] = (counts[heroName] ?? 0) + stat.matches;
          }
        }
      }
    }

    console.log('counts: ', counts)
    return counts;
  }, [vectorizedCombStats]);

  const account_id = 26655054

  type CombStat = {
    hero_ids: number[];
    wins: number;
    losses: number;
    matches: number;
  };

  const decodeVector = (vec: number[]): number[] => {
    return vec
      .map((v, i) => (v === 1 ? i + 1 : null))
      .filter((v): v is number => v !== null);
  }

  useEffect(() => {

    axios
      .get("https://api.deadlock-api.com/v1/analytics/hero-comb-stats")
      .then(res => {
        setCombStats(res.data.slice(0, 50));
    });
  }, [])

  return (
    <>
      <div className="container">
        <div className='heroes'>
          {combStats.map(
            (stats) => {
              return (
                <>
                <div className='stats-container'>
                    <p>Wins: {stats.wins}</p>
                    <p>Losses: {stats.losses}</p>
                    <p>Matches: {stats.matches}</p>
                </div>
                  <div className='heroes-container'>
                    {stats.hero_ids.map((id) => {
                      return (
                        <p key={id}>
                          {heroIdToName[id]}
                        </p>
                      )
                    })}
                  </div>
                
                </>
              )
            })}
        </div>
      </div>
    </>
  )
}

export default App

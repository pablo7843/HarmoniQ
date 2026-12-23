import React from 'react';
import { useState } from 'react'
import './search.css';
import { SongCards } from '../songCards/SongCards'
import { FormattedMessage } from 'react-intl';


const Search = () => {
  
  const [search, setSearch] = useState();
  const [exist, setExist] = useState(false);
  const [secondSearch, setSecondSearch] = useState();

  function handleSearch(e){
    if(!search){
      e.preventDefault();
      alert('Escribe una cancion para buscar!!')
    }else{
      e.preventDefault();
      searchSpotify(search)
     
    }
  }

  async function searchSpotify(search){
    try {
      let res = await fetch(`/api/spotify?q=${encodeURIComponent(search)}`)
      let data = await res.json();
      console.log(data)
     console.log(data.tracks.items)
      setExist(true)
      setSecondSearch(data.tracks.items)
      
    } catch (error) {
      console.log(`Error: `)
    }
  }
  
//  useEffect(()=>{
//     searchSpotify()
//   },[exist])



  
  return (
    <div className="App">
      <div className="info">
        <div className="formulario">
          <h2><FormattedMessage id="search" /></h2>
          <br />
          <form onSubmit={handleSearch}> 
          <input
              className='input-search'
              type="text"
              name=""
              id=""
              placeholder="Search song here..."
              onChange={(e) => setSearch(e.target.value)}
          />

            <button><FormattedMessage id="button-search" /></button>
          </form>
        </div>
      </div>
      {exist && (
        <>
          <SongCards secondSearch={secondSearch} />
        </>
      )}
    </div>
  );
};

export default Search;

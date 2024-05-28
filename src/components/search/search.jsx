import React from 'react';
import { useEffect, useState } from 'react'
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

  const options = {
    method: 'GET',
    headers: {
      'X-RapidAPI-Key': '048d4ca903mshdf3d6c5199dcb3dp135ee6jsn96d9cafe1e2b',
      'X-RapidAPI-Host': 'spotify-web2.p.rapidapi.com'
    }
  };
  
  async function searchSpotify(search){
    try {
      let url = `https://spotify-web2.p.rapidapi.com/search/?q=${search}&type=multi&offset=0&limit=20&numberOfTopResults=10`
      let res = await fetch(url, options)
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

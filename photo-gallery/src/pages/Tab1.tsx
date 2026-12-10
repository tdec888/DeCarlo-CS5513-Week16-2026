import { IonContent, IonHeader, IonPage, IonTitle, IonToolbar, IonList, IonListHeader,
  IonItem, IonLabel } from '@ionic/react';

import React, {useState, useEffect} from 'react'; 

import './Tab1.css';

import ExploreContainer from '../components/ExploreContainer';


const Tab1: React.FC = () => {

  const [dataset, setDataset] = useState([]);

  const dataURL = 'https://dev-de-carlo-cs-5513-week-11.pantheonsite.io/wp-json/twentytwentyone-child/v1/special2'

  useEffect(() => {
    fetch(dataURL)
    .then(response => response.json())
    .then(data => setDataset(data))
  }, [])



  return (


    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Movies</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent fullscreen>
        <IonHeader collapse="condense">
          <IonToolbar>
            <IonTitle size="large">Movies</IonTitle>
          </IonToolbar>
        </IonHeader>


        {
          <IonList id="MyList">
              <IonListHeader>Movies</IonListHeader>
              
              {dataset.map((item, index) => (
                <IonItem lines="inset" key={index}>
                  <IonLabel>
                    <h4> {item.movie_name} 1</h4>

                    <img src= {item.image_url} alt={item.movie_name} width="5%"/> 
                    <p>
                    <h4> {item.movie_description}</h4>
                    </p>

                  </IonLabel>

                  
                </IonItem>
              ))}


          </IonList>
          
        }




        <ExploreContainer name="Tab 1 page" />
      </IonContent>
    </IonPage>
  );



  


  
};

export default Tab1;

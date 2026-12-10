import { IonContent, IonHeader, IonPage, IonTitle, IonToolbar, IonList, IonListHeader,
  IonItem, IonLabel } from '@ionic/react';

import React, {useState, useEffect} from 'react'; 

import './Tab3.css';

import ExploreContainer from '../components/ExploreContainer';


const Tab3: React.FC = () => {

  const [dataset, setDataset] = useState([]);

  const dataURL = 'https://dev-de-carlo-cs-5513-week-11.pantheonsite.io/wp-json/twentytwentyone-child/v1/special4'

  useEffect(() => {
    fetch(dataURL)
    .then(response => response.json())
    .then(data => setDataset(data))
  }, [])



  return (


    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Snacks</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent fullscreen>
        <IonHeader collapse="condense">
          <IonToolbar>
            <IonTitle size="large">Snacks</IonTitle>
          </IonToolbar>
        </IonHeader>


        {
          <IonList id="MyList">
              <IonListHeader><h1>Snacks</h1></IonListHeader>
              
              {dataset.map((item, index) => (
                <IonItem lines="inset" key={index}>

                  <IonLabel>
                   <div> <h1> {item.snack_name} 1</h1>
                    <img src= {item.image_url} alt={item.snack_name} width="5%"/> 
                    </div>
                    <p>
                    {item.description}
                    </p>

                  </IonLabel>

                  
                </IonItem>
              ))}


          </IonList>
          
        }




        <ExploreContainer name="Tab 3 page" />
      </IonContent>
    </IonPage>
  );



  


  
};

export default Tab3;

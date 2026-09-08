import { FlickModel } from '~/models/flick.model';
import { FlickService } from '~/services/flick.service';

interface MainProps {
  frameId?: string;
}

export function Home({ frameId }: MainProps) {
  const flicks = FlickService.getFlicks();

  return (
    <page onNavigatedTo={() => console.log('[main] navigatedTo')} className="bg-primary">
      <actionbar
        title="NativeFlix"
        flat="true"
      />
      <stacklayout height="100%" className="bg-primary">
        <listview
          className="bg-primary"
          onItemTap={(e: any) => console.log('Tapped:', e.index)}
        >
          {flicks.map((flick) => (
            <gridlayout
              key={flick.id}
              rows="150, auto"
              columns="*"
              className="card bg-secondary"
            >
              <image
                row="0"
                stretch="aspectFill"
                src={flick.image}
                className="card-image"
              />
              <stacklayout row="1" className="card-body">
                <label
                  text={flick.title}
                  className="card-title"
                />
                <label
                  text={flick.description}
                  textWrap={true}
                  className="card-description"
                />
              </stacklayout>
            </gridlayout>
          ))}
        </listview>
      </stacklayout>
    </page>
  );
}

export const HomeScreen = Home;
export default Home;

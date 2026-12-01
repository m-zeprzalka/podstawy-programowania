#include <iostream>
#include <iomanip>
using namespace std;

class Zegar
{
public:
    Zegar(int godziny, int noweMinuty)
    {
        minuty = godziny * 60 + noweMinuty;
    }

    void dodajMinuty(int ile)
    {
        minuty = (minuty + ile) % 1440;   // doba ma 1440 minut
    }

    void pokaz()
    {
        cout << setfill('0') << setw(2) << minuty / 60 << ":"
             << setw(2) << minuty % 60 << endl;
    }

private:
    int minuty;
};

int main()
{
    int godziny;
    int minuty;
    int ileDodac;
    cin >> godziny >> minuty >> ileDodac;

    Zegar zegar(godziny, minuty);
    zegar.pokaz();
    zegar.dodajMinuty(ileDodac);
    zegar.pokaz();
    return 0;
}

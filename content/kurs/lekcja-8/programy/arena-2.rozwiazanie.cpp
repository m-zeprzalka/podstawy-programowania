#include <iostream>
#include <string>
using namespace std;

// Pasek życia: jeden znak # na każde pełne 5 punktów
void pokazPasekHP(string kto, int zycie)
{
    cout << kto << " ";
    for (int i = 0; i < zycie / 5; i++)
    {
        cout << "#";
    }
    cout << " " << zycie << " HP" << endl;
}

// Licznik tur pamięta wartość między wywołaniami
int nowaTura()
{
    static int tura = 0;
    tura++;
    cout << "--- Tura " << tura << " ---" << endl;
    return tura;
}

int wybierzAkcje()
{
    int wybor;
    cout << "1. Atak  2. Mikstura: ";
    cin >> wybor;
    return wybor;
}

int main()
{
    int zycieBohatera = 30;
    int zycieGoblina = 25;
    int mikstury = 2;
    int tura = 0;

    while (zycieBohatera > 0 && zycieGoblina > 0)
    {
        tura = nowaTura();
        pokazPasekHP("Bohater", zycieBohatera);

        int wybor = wybierzAkcje();
        if (wybor == 1)
        {
            zycieGoblina -= 8;
            cout << "Zadajesz 8 obrażeń." << endl;
        }
        else if (wybor == 2 && mikstury > 0)
        {
            zycieBohatera += 10;
            mikstury--;
            cout << "Pijesz miksturę (+10 HP)." << endl;
        }
        else
        {
            cout << "Tracisz turę." << endl;
        }

        if (zycieGoblina > 0)
        {
            zycieBohatera -= 6;
            cout << "Goblin zadaje 6 obrażeń." << endl;
        }
    }

    if (zycieBohatera > 0)
    {
        cout << "Wygrana w turze " << tura << "!" << endl;
    }
    else
    {
        cout << "Przegrana w turze " << tura << "." << endl;
    }
    return 0;
}

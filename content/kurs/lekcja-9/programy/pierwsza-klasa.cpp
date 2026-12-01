#include <iostream>
#include <string>
using namespace std;

// Klasa to przepis: jakie dane (pola) i jakie działania (metody) ma bohater
class Bohater
{
public:
    string imie;
    int zycie;
    int atak;

    void przedstawSie()
    {
        cout << "Jestem " << imie << ", mam " << zycie << " HP i " << atak << " ataku." << endl;
    }
};   // średnik po klamrze klasy jest obowiązkowy

int main()
{
    Bohater aria;          // obiekt: konkretny bohater zrobiony według przepisu
    aria.imie = "Aria";    // kropka: pole tego obiektu
    aria.zycie = 100;
    aria.atak = 12;

    Bohater borin;         // drugi obiekt tej samej klasy, z własnymi wartościami
    borin.imie = "Borin";
    borin.zycie = 140;
    borin.atak = 8;

    aria.przedstawSie();   // kropka: metoda tego obiektu
    borin.przedstawSie();
    return 0;
}

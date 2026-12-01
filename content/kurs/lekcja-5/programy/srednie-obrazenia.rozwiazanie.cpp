#include <iostream>
using namespace std;

int main()
{
    const int CIOSY = 5;
    int obrazenia[CIOSY];

    for (int i = 0; i < CIOSY; i++)
    {
        cout << "Cios " << i + 1 << ": ";
        cin >> obrazenia[i];
    }

    int suma = 0;
    for (int i = 0; i < CIOSY; i++)
    {
        suma += obrazenia[i];
    }

    // static_cast<double>: dzielenie z ułamkiem, a nie całkowite
    double srednia = static_cast<double>(suma) / CIOSY;
    cout << "Średnie obrażenia: " << srednia << endl;
    return 0;
}

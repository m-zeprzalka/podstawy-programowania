#include <iostream>
using namespace std;

int main()
{
    int cios1 = 10;
    int cios2 = 7;
    int cios3 = 8;
    // 3.0 to liczba z ułamkiem, więc dzielenie nie ucina wyniku
    double srednia = (cios1 + cios2 + cios3) / 3.0;
    cout << "Średnie obrażenia: " << srednia << endl;
    return 0;
}

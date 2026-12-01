#include <iostream>
using namespace std;

int main()
{
    int licznik = 3;   // zmienna sterująca

    // warunek: działaj, dopóki jest prawdziwy
    while (licznik > 0)
    {
        cout << licznik << "..." << endl;   // ciało pętli
        // zmiana: bez niej pętla nigdy się nie skończy
        licznik--;
    }

    cout << "Start!" << endl;
    return 0;
}
